import { createClient as createBaseClient } from "@supabase/supabase-js";
import { localSupabaseConfig } from "@kairo/feature-flags";
import { NextResponse } from "next/server";
import { env } from "@/env";
import { dispatchOnboardingClassification } from "@/lib/inngest";
import { onboardingDispatchAttempt } from "@/lib/onboarding-state";
import { CONSENT_COOKIE, consentPath, readConsentCookie } from "@/lib/mailbox-consent";
import { createBufferedRouteClient } from "@/lib/supabase/server";
import { DESKTOP_COOKIE, DESKTOP_PARAM, PORT_PARAM, handoffPath, isDesktopDestination, parsePort, readDesktopCookie } from "@/lib/desktop-signin";
import type { Database } from "@/types/supabase";

// ---------------------------------------------------------------------------
// GET /auth/callback
//
// Handles all four post-OAuth scenarios (KAI-172, updated KAI-218):
//
//  1. Email exists + same provider (Google)
//     → Supabase logs them in normally. User has account_members → dashboard.
//
//  2. Email exists with email/pass + Google OAuth attempted
//     → Supabase creates a duplicate auth.user (no native UI toggle to prevent
//        this). We detect it by checking if another profile with the same email
//        already exists, then delete the duplicate and redirect to /auth/error.
//
//  3. Email has pending invitation + Google OAuth
//     → User is created/logged in. We auto-accept the invitation, create
//        account_members, delete the invitation, redirect to dashboard.
//
//  4. Brand-new user, no invitation
//     → KAI-218: call provision_account_for_user RPC to create accounts +
//        account_members(owner). Then save Gmail channel and dispatch pipeline.
//        Redirect to /wizard/complete so the owner can name their organisation.
//
// Execution order (KAI-218):
//   exchangeCodeForSession → duplicate check → resolve existing membership
//   → detect pending invitation → accept OR provision new account
//   → save gmail_accounts + support_channels (account_id now guaranteed)
//     (with no refresh token stored: repeat the sign-in asking for consent)
//   → re-verify session (KAI-206) → dispatch Inngest → routing
//
// After the invitation/provision step, membership.account_id is guaranteed
// for all four scenarios that reach the Gmail block.
//
// KAI-206: cookie-buffer pattern.
// `@supabase/auth-helpers-nextjs` writes session cookies via `cookies()` from
// `next/headers`, which is unreliable in Next.js 15 route handlers — failures
// are silently swallowed and the session never reaches the browser. Instead we
// collect cookie writes into a buffer and attach them directly to whatever
// NextResponse we end up returning. Tracked for full migration to @supabase/ssr
// in KAI-207.
// ---------------------------------------------------------------------------

interface BufferedCookie {
  name: string;
  value: string;
  options: Parameters<typeof NextResponse.prototype.cookies.set>[2];
}

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const appUrl = env.NEXT_PUBLIC_APP_URL;

  // ── Handle any OAuth-level error params ──────────────────────────────────
  const oauthError = requestUrl.searchParams.get("error");
  const oauthErrorDesc = requestUrl.searchParams.get("error_description") ?? "";

  if (oauthError === "access_denied") {
    return NextResponse.redirect(`${appUrl}/wizard?error=access_denied`);
  }

  if (oauthError) {
    return NextResponse.redirect(
      `${appUrl}/auth/error?type=oauth_error&description=${encodeURIComponent(oauthErrorDesc || oauthError)}`
    );
  }

  // A sign-in started from the desktop app returns to it through a kairo:// link.
  const remembered = readDesktopCookie(request.headers.get("cookie"));
  const desktop = isDesktopDestination(requestUrl.searchParams.get(DESKTOP_PARAM)) || remembered.desktop;
  const desktopPort = parsePort(requestUrl.searchParams.get(PORT_PARAM)) ?? remembered.port;

  // Set when this sign-in is the repetition that asked for Google's consent screen.
  const consent = readConsentCookie(request.headers.get("cookie"));

  const code = requestUrl.searchParams.get("code");
  if (!code) {
    return NextResponse.redirect(`${appUrl}/wizard`);
  }

  // ── Build a request-scoped supabase client with a cookie buffer ──────────
  const cookieJar: BufferedCookie[] = [];
  // The desktop sign-in is consumed here: a later sign-in in the browser must not inherit it.
  if (remembered.desktop) cookieJar.push({ name: DESKTOP_COOKIE, value: "", options: { maxAge: 0, path: "/" } });

  if (consent) cookieJar.push({ name: CONSENT_COOKIE, value: "", options: { maxAge: 0, path: "/" } });

  const { client: supabase, attach } = createBufferedRouteClient(request);
  const attachCookies = (response: NextResponse, jar: BufferedCookie[]): NextResponse => {
    for (const { name, value, options } of jar) response.cookies.set(name, value, options);
    return attach(response);
  };

  const admin = createBaseClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.SUPABASE_SECRET_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );

  const { data, error } = await supabase.auth.exchangeCodeForSession(code);

  if (error || !data.session || !data.user) {
    return attachCookies(NextResponse.redirect(
      `${appUrl}/auth/error?type=session_error&description=${encodeURIComponent(error?.message ?? "Unknown error")}`
    ), cookieJar);
  }

  const user = data.user;
  const session = data.session;

  // ── Scenario 2: duplicate detection ──────────────────────────────────────
  if (user.email) {
    const { data: existingProfile } = await admin
      .from("profiles")
      .select("id")
      .eq("email", user.email)
      .neq("id", user.id)
      .maybeSingle();

    if (existingProfile) {
      await admin.auth.admin.deleteUser(user.id);
      return attachCookies(NextResponse.redirect(`${appUrl}/auth/error?type=duplicate_email`), cookieJar);
    }
  }

  // ── Resolve existing active membership ────────────────────────────────────
  // Distinguishes Scenario 1 (returning user) from Scenarios 3 & 4.
  // We capture whether membership was pre-existing to choose the right redirect
  // at the end — Scenario 4 must go to /wizard/complete, not /auth/handoff.
  const { data: existingMembership } = await supabase
    .from("account_members")
    .select("account_id, role")
    .eq("user_id", user.id)
    .eq("status", "active")
    .order("joined_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  // Mutable reference: will be set by invitation acceptance (Scenario 3) or
  // account provisioning (Scenario 4) if no pre-existing membership was found.
  let resolvedAccountId: string | null = existingMembership?.account_id ?? null;

  // ── Scenario 3: auto-accept a pending invitation ──────────────────────────
  // Must run BEFORE provisioning so an invited user never gets a second account.
  let acceptedInvitation = false;
  if (!resolvedAccountId && user.email) {
    const now = new Date().toISOString();

    const { data: invitations } = await supabase
      .from("account_invitations")
      .select("id, account_id, role")
      .eq("email", user.email)
      .gt("expires_at", now)
      .limit(1);

    const invitation = invitations?.[0];

    if (invitation) {
      const { error: insertError } = await supabase.from("account_members").insert({
        account_id: invitation.account_id,
        user_id:    user.id,
        role:       invitation.role,
        status:     "active",
        invited_at: now,
        joined_at:  now,
      });

      if (!insertError) {
        await supabase.from("account_invitations").delete().eq("id", invitation.id);
        resolvedAccountId = invitation.account_id;
        acceptedInvitation = true;
      } else {
        console.error(
          `[KAI-218] failed to insert account_members for invitation ${invitation.id}: ${insertError.message}`
        );
      }
    }
  }

  // ── Scenario 4: brand-new user, no invitation ─────────────────────────────
  // KAI-218: call the RPC created in KAI-217 to provision accounts +
  // account_members(owner, active) atomically. The RPC is idempotent — if the
  // defensive trigger (z_ensure_account_on_signup) already ran it returns the
  // existing account_id without creating duplicates.
  if (!resolvedAccountId) {
    console.info(`[KAI-218] provisioning new account for user=${user.id} email=${user.email ?? "unknown"}`);

    const { data: newAccountId, error: rpcError } = await admin.rpc(
      "provision_account_for_user",
      { p_user_id: user.id }
    );

    if (rpcError || !newAccountId) {
      console.error(
        `[KAI-218] provisioning failed for user=${user.id}: ${rpcError?.message ?? "no account_id returned"}`
      );
      return attachCookies(
        NextResponse.redirect(`${appUrl}/auth/error?type=provisioning_failed`),
        cookieJar
      );
    }

    resolvedAccountId = newAccountId as string;
    console.info(`[KAI-218] provisioned account_id=${resolvedAccountId} for user=${user.id}`);
  }

  // ── Save Gmail OAuth tokens (oauth_credentials + support_channels) ──────
  // resolvedAccountId is guaranteed at this point for all scenarios.
  // provider_token is only present when Google actually issued one — first
  // connect, a newly-granted scope, or a re-consent after revocation.
  // /bff/auth/google no longer forces `prompt: "consent"` on every login
  // (that was the root cause of Tier 1 re-firing on every login — fixed at
  // the source now, and Tier 1 is gated on the account's own state), so a routine
  // returning-user login typically has no provider_token at all and this
  // whole block is skipped — nothing needs refreshing when Google didn't
  // reissue anything.
  // gmail_accounts dropped in ADR-022 Phase 5; oauth_credentials is now canonical.
  if (session.provider_token && user.email) {
    // ── Persist OAuth credentials — pipeline MUST NOT dispatch if this fails ─
    const { data: credData, error: credError } = await supabase
      .from("oauth_credentials")
      .upsert({
        account_id:           resolvedAccountId,
        provider:             "gmail",
        granted_by_user_id:   user.id,
        external_account_id:  user.email,
        access_token_enc:     session.provider_token,
        // Google issues a refresh token only on first consent; a later login without one must keep the stored token.
        ...(session.provider_refresh_token ? { refresh_token_enc: session.provider_refresh_token } : {}),
        expires_at:           new Date(Date.now() + 3600 * 1000).toISOString(),
      }, { onConflict: "account_id,provider,external_account_id" })
      .select("id, refresh_token_enc")
      .single();

    if (credError || !credData) {
      console.error(
        `[KAI-202] oauth_credentials upsert failed for user=${user.id}: ${credError?.message} — aborting pipeline dispatch`
      );
      return attachCookies(
        NextResponse.redirect(`${appUrl}/auth/error?type=credentials_error&description=${encodeURIComponent(credError?.message ?? "unknown")}`),
        cookieJar
      );
    }

    // Without a refresh token the mailbox stops being readable within the hour. Google sends none
    // to someone who already granted access, so the consent screen is asked for, only once.
    // Nothing is dispatched yet: the repeated sign-in does it.
    if (!credData.refresh_token_enc) {
      if (!consent) {
        const origin = existingMembership || acceptedInvitation ? "returning" : "new";
        cookieJar.push({ name: CONSENT_COOKIE, value: origin, options: { httpOnly: true, sameSite: "lax", maxAge: 600, path: "/" } });
        return attachCookies(NextResponse.redirect(`${appUrl}${consentPath(desktop, desktopPort)}`), cookieJar);
      }
      console.error(`[KAI-202] no refresh token after consent for user=${user.id} — the mailbox will need reconnecting`);
    }

    // KAI-173: register the inbox as a support channel.
    // credential_id links to the oauth_credentials row just upserted (ADR-022).
    // oauth_tokens jsonb is no longer written — tokens live in oauth_credentials.
    const { error: channelError } = await supabase.from("support_channels").upsert({
      account_id:             resolvedAccountId,
      channel_type:           "gmail",
      email_address:          user.email,
      display_name:           (user.user_metadata?.full_name as string | undefined)
                                ?? (user.user_metadata?.name as string | undefined)
                                ?? user.email,
      credential_id:          credData.id,
      connected_by_user_id:   user.id,
      is_primary:             true,
      is_active:              true,
    }, { onConflict: "account_id,email_address" });

    if (channelError) {
      console.error(
        `[KAI-173] support_channels upsert failed for user=${user.id}: ${channelError.message} — aborting pipeline dispatch`
      );
      return attachCookies(
        NextResponse.redirect(`${appUrl}/auth/error?type=channel_error&description=${encodeURIComponent(channelError.message)}`),
        cookieJar
      );
    }

    // ── Register technical pipeline integration (channel_integrations) ───
    // channel_integrations is the operational connection used by the messages
    // pipeline to record individual inbound/outbound messages and track their
    // classification status.  It is referenced by messages.channel_integration_id
    // (NOT NULL FK), so without this row the pipeline cannot write to messages.
    //
    // This write is NON-FATAL for dispatch: if it fails the pipeline still runs
    // and creates tickets.  What won't work is the omnichannel messages layer
    // (messages table stays empty, conversations have no message records).
    // That is acceptable — tickets are the primary deliverable.
    const { error: ciError } = await supabase.from("channel_integrations").upsert({
      account_id:          resolvedAccountId,
      provider:            "gmail",
      external_account_id: user.email,
      display_name:        user.email,
      is_active:           true,
    }, { onConflict: "account_id,provider,external_account_id" });

    if (ciError) {
      // Non-fatal: log and continue — pipeline and tickets are unaffected.
      // If this happens consistently it indicates a schema or RLS issue that
      // should be investigated but must not block the user's auth flow.
      console.error(
        `[KAI-202] channel_integrations upsert failed for user=${user.id}: ${ciError.message} — messages pipeline will be degraded`
      );
    }

    // ── KAI-206 (B1): verify session token is still coherent ─────────────
    if (!session.access_token || session.user.id !== user.id) {
      console.error(
        `[KAI-206] session state inconsistent for user ${user.id} — aborting pipeline dispatch`
      );
      return attachCookies(
        NextResponse.redirect(`${appUrl}/auth/error?type=session_error&description=verification_failed`),
        cookieJar
      );
    }
  }

  // ── KAI-202: dispatch the first classification pass ─────────────────────
  // Whether the pass still has to run is a property of the account, not of
  // the login (see lib/onboarding-state.ts): a pass that never ran, or ran
  // into an error and classified nothing, is dispatched again by the next
  // login. Tier 1 applies the same rule as its own backstop.
  const onboardingAttempt = resolvedAccountId && session.access_token && session.user.id === user.id
    ? await onboardingDispatchAttempt(admin, resolvedAccountId)
    : null;
  if (resolvedAccountId && onboardingAttempt) {
    try {
      await dispatchOnboardingClassification({
        userId:           user.id,
        accountId:        resolvedAccountId,
        gmailAccessToken: session.provider_token ?? "",
        attempt:          onboardingAttempt,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error(`[KAI-202] dispatch wrapper threw: ${msg}`);
    }
  }

  // ── Routing ───────────────────────────────────────────────────────────────
  // Scenario 1: returning user with pre-existing membership. A new account that went through
  // the consent screen already has one, and still belongs to Scenario 4.
  if (existingMembership && consent !== "new") {
    if (desktop) {
      return attachCookies(NextResponse.redirect(`${appUrl}${handoffPath(true, desktopPort)}`), cookieJar);
    }
    if (localSupabaseConfig(process.env) && existingMembership.role === "owner") {
      const { data: account, error } = await supabase.from("accounts")
        .select("onboarding_completed_at").eq("id", existingMembership.account_id).maybeSingle();
      if (error || !account) return attachCookies(NextResponse.redirect(`${appUrl}/auth/error?type=session_error`), cookieJar);
      if (!account.onboarding_completed_at) return attachCookies(NextResponse.redirect(`${appUrl}/wizard/complete`), cookieJar);
    }
    return attachCookies(NextResponse.redirect(`${appUrl}/auth/handoff`), cookieJar);
  }

  // Scenario 3: invitation just accepted — account already existed, skip wizard
  if (acceptedInvitation) {
    return attachCookies(NextResponse.redirect(`${appUrl}${handoffPath(desktop, desktopPort)}`), cookieJar);
  }

  // Scenario 4: account just provisioned — send to wizard to name the organisation
  return attachCookies(NextResponse.redirect(`${appUrl}/wizard/complete`), cookieJar);
}
