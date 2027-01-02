# auth-card

## Purpose

Access shell and card for sign-in, invitation, password and error pages, plus the session handoff.

## Variants

- Shell (`.a-shell`): two equal columns with a 16px margin and a 16px gap, on `surface.sidebar`, full viewport height.
- Left panel (`.a-panel`): `app.frame` (`accent.default` in Kairo), `radius.stage` (28px), padding 40px, full height. Top: the logo in white (kairo-logo on accent: 24px symbol, 20px word, 8px gap). Center: the hero mascot (character with limbs) at 60% of the panel, max 380px. Bottom `.a-say`: a 36px/600 sentence (`.a-big`, tracking −0.03em) with its last words in an `.hl` pill (`app.highlight` with `app.highlightText`: white with accent text in Kairo), and a supporting line `.a-line` at 17px. The panel is plain: no background pattern.
- With the symbol: the panel carries a large kairo-mark (`.a-mascot.sym`, 78% of the width, 56% of the height) instead of the mascot, and at the top the kairo-logo with the word alone. It is the one of Kelan: ink panel, highlight in `accent.default` with white text.
- Google only: the card holds a single `.gbtn.lg` "Continue with Google", with no fields, no "or with your email" and no sign-up link. For an app with restricted access; an account without permission lands on status-panel.
- Right column (`.a-col`) on `surface.sidebar`: header `.a-head` 56px (`size.auth-header`) with the ES / EN selector (`.segc.fseg`) on the right · centered content `.a-main` · footer `.a-foot`, one centered 13px line in `text.secondary` (Terms · Privacy · copyright · version).
- Content: a 420px column (`layout.auth`; 440px for the invitation), 20px gap: title `.a-h1` 24px/600 and subtitle `.a-sub` 15px `text.secondary`, centered; then the card; under it the alternative link in `.a-sub` (create an account).
- Card (`.card.acard`): white (`surface.page`), no border, no shadow, `radius.sheet` (24px), padding 32px, 20px gap. Providers: 48px `.gbtn.lg` full width on `surface.sidebar` (hover `surface.hover`) with the Google logo or a lock for SSO; under them "or with your email" in `.a-note` (13px `text.secondary`). No divider lines. Fields: web field (48px, `radius.field-lg` 14px, 15px) with a 13px `.flabel`; the forgotten password `.lnk` 13px, to the right of the password label. Error: callout `.bad.lg` (15px, padding 14×16, radius 14px, no shadow) with `role="alert"`. Action: `.pbtn.lg` 48px full width. ↵ in any field submits.
- Invitation: above the title, the inviter tile (48px box, radius 14px, with a 28px avatar). Inside the card (padding 28px, 16px gap): a `dl` on `surface.sidebar` (radius 16px, padding 20px, 15px, 88px label column) with workspace, role (26px chip on `surface.page`) and invited by; the email in a read-only field with `.a-note`; accept and create a password (`.pbtn.lg`) and accept with Google (`.gbtn.lg`).
- Password: password-strength inside the card.
- Handoff (`.a-handoff`): full-page `accent.default` with white text. 72px header with the white logo and ES / EN; centered 420px content with a 32px gap: 220px mascot, title `.a-h1` + `.a-sub` in an `aria-live` region, and the steps in progress-steps (wait variant) inside a white card. When finished, the white button `.pbtn.lg.white` (text `color.on-field`, min width 220px) and the fallback in a white `.a-note` with an underlined link.
- Desktop (sign-in window of the desktop app): instead of the web shell, the 44px `.auth-bar`: a drag area with the system controls slot on the left (see window-chrome) and, on the right, the language select without background or border (132px); no footer. "Sign in" ends with a kbd ↵ (`aria-hidden`): transparent fill, border `text.onAccent` at 40%, text `text.onAccent`, 4px left margin. Above the title, the brand mark on a 40px `accent.default` plate with `radius.input`. Subtitle "Use the account of your workspace. Your queue is where you left it." Under the card, a small note in `text.tertiary`: "The desktop app is for workspaces that are set up. Sign-up and initial setup happen on holakairo.com."
- Desktop, continue in your browser: Google and SSO are confirmed in the browser. Pressing them replaces the form card with `.auth-wait` (card, padding 28px 24px, 14px gap, centered): skeleton dot · "Continue in your browser" 15px/600 · small text, max 300px: "We opened holakairo.com so you can confirm access. When you finish, come back here: the app opens by itself." · Copy link (secondary with the copy icon; after copying, "Link copied") and Cancel (ghost, back to the form).

## States

- **default**: As described in Variants.
- **hover**: Button hovers.
- **active**: Field focus.
- **disabled**: Sign in is disabled while the email or the password is missing. In set password, the action waits for its three requirements.
- **loading**: Submit is disabled at .6 with `aria-busy` and fields become read-only; no spinner. Handoff: the active step shows a 14px round skeleton (`.shim.round`). Desktop: while waiting for the browser, the `.auth-wait` card.
- **error**: Error callout `.bad.lg` with `role="alert"`: the email or the password does not match; it asks to check them and try again. Desktop: if the browser does not confirm, `.auth-wait` returns to the form with the same callout and the reason.

## Accessibility

- One `<h1>`: the title. Every field has a label; autocomplete attributes set; error announced as alert.
- The mark, the mascot and the skeleton are decorative (`alt=""`). The language select has a visually hidden label.
- Handoff: the title and subtitle are an `aria-live="polite"` region. `.auth-wait` is `role="status"`; focus moves to Copy link.

## Domain value

Sign in, accept an invitation, create or reset a password, and hand the session to the app. Example: support@acme.com at Acme.

## Platforms

- **web**: Public web (no session) and the sign-in of Kelan.
- **desktop**: Sign-in window of the desktop app, desktop variant on macOS; on Windows and Linux the same window with the native frame and no controls slot.
- **mobile**: Designed. Below 860px the access shell becomes one column with the panel as a 200px strip.
