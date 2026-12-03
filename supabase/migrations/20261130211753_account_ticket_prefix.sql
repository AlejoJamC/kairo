-- Each account sets the prefix of its ticket ids (the "ABC" of ABC-453).
-- Existing accounts start empty and set it in the workspace settings; a new
-- account gets it derived from its name when it is provisioned.

-- The database enforces the shape, whatever writes the value: letters only, at most five,
-- in the case written. The settings and the API normalize to the same rule.
ALTER TABLE public.accounts
  ADD COLUMN ticket_prefix text NOT NULL DEFAULT '',
  ADD CONSTRAINT chk_accounts_ticket_prefix CHECK (ticket_prefix ~ '^[A-Za-z]{0,5}$');

COMMENT ON COLUMN public.accounts.ticket_prefix IS
  'Prefix of the human ticket id (<prefix>-<ticket_number>) and of the traceability token in outbound email subjects. Up to five letters; empty until the account sets it.';

-- The prefix a new account starts with: the first word of its name, letters only,
-- upper case. A word of exactly five letters is kept whole; any other word gives
-- its first three letters.
CREATE OR REPLACE FUNCTION public.derive_ticket_prefix(p_name text)
RETURNS text
LANGUAGE sql
IMMUTABLE
SET search_path TO 'public'
AS $$
  SELECT CASE WHEN length(word) = 5 THEN word ELSE left(word, 3) END
  FROM (
    SELECT upper(regexp_replace(
      translate(COALESCE(substring(btrim(COALESCE(p_name, '')) FROM '^\S+'), ''),
                'áéíóúüñÁÉÍÓÚÜÑ', 'aeiouunAEIOUUN'),
      '[^A-Za-z]', '', 'g')) AS word
  ) AS first_word;
$$;

REVOKE EXECUTE ON FUNCTION public.derive_ticket_prefix(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.derive_ticket_prefix(text) TO service_role;

CREATE OR REPLACE FUNCTION public.provision_account_for_user(
    p_user_id uuid,
    p_account_name text DEFAULT NULL::text,
    p_plan_code text DEFAULT 'starter'::text,
    p_seat_limit integer DEFAULT NULL::integer
) RETURNS uuid
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
    v_existing_id  uuid;
    v_account_id   uuid;
    v_plan_id      uuid;
    v_name         text;
    v_slug_base    text;
    v_slug         text;
    v_email        text;
    v_display_name text;
    v_company_name text;
BEGIN
    -- ── Guard: return existing account_id if user already has an active membership ──
    SELECT am.account_id INTO v_existing_id
    FROM public.account_members am
    WHERE am.user_id  = p_user_id
      AND am.status   = 'active'
    ORDER BY am.joined_at NULLS LAST, am.invited_at NULLS LAST
    LIMIT 1;

    IF v_existing_id IS NOT NULL THEN
        RETURN v_existing_id;
    END IF;

    -- ── Resolve plan_id from p_plan_code ──────────────────────────────────
    SELECT id INTO v_plan_id
    FROM public.plans
    WHERE code = p_plan_code
    LIMIT 1;

    IF v_plan_id IS NULL THEN
        RAISE EXCEPTION 'provision_account_for_user: invalid plan_code: %', p_plan_code;
    END IF;

    -- ── Resolve user identity for name derivation ──────────────────────────
    SELECT u.email,
           COALESCE(p.name, ''),
           COALESCE(p.company_name, '')
      INTO v_email, v_display_name, v_company_name
    FROM auth.users u
    LEFT JOIN public.profiles p ON p.id = u.id
    WHERE u.id = p_user_id;

    IF v_email IS NULL THEN
        RAISE EXCEPTION
            'provision_account_for_user: user % not found in auth.users', p_user_id;
    END IF;

    -- ── Derive account name (priority: explicit arg > company_name > display_name > email prefix) ──
    v_name := COALESCE(
        NULLIF(trim(p_account_name),  ''),
        NULLIF(trim(v_company_name),  ''),
        NULLIF(trim(v_display_name),  ''),
        split_part(v_email, '@', 1)
    );

    IF v_name IS NULL OR trim(v_name) = '' THEN
        v_name := 'account';
    END IF;

    -- ── Derive URL-safe slug with random suffix ────────────────────────────
    v_slug_base := lower(regexp_replace(trim(v_name), '[^a-z0-9]+', '-', 'g'));
    v_slug_base := trim(both '-' from v_slug_base);
    IF v_slug_base = '' THEN
        v_slug_base := 'account';
    END IF;
    v_slug := v_slug_base || '-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 6);

    -- ── Atomic insert: accounts + account_members ──────────────────────────
    BEGIN
        INSERT INTO public.accounts (name, slug, plan_id, seat_limit, ticket_prefix)
        VALUES (v_name, v_slug, v_plan_id, p_seat_limit, public.derive_ticket_prefix(v_name))
        RETURNING id INTO v_account_id;

        INSERT INTO public.account_members
            (account_id, user_id, role, status, joined_at)
        VALUES
            (v_account_id, p_user_id, 'owner', 'active', now());

    EXCEPTION
        WHEN unique_violation THEN
            SELECT am.account_id INTO v_account_id
            FROM public.account_members am
            WHERE am.user_id = p_user_id
              AND am.status  = 'active'
            ORDER BY am.joined_at NULLS LAST
            LIMIT 1;

            IF v_account_id IS NULL THEN
                RAISE EXCEPTION
                    'provision_account_for_user: unique_violation but no membership found for user %',
                    p_user_id;
            END IF;
    END;

    RETURN v_account_id;
END;
$$;
