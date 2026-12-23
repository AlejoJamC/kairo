# login

## Purpose

Sign-in page of the public web.

## Variants

- Access shell (auth-card): accent panel on the left with the white logo, the mascot and the sentence; right column with ES / EN, content and footer.
- Title and subtitle; access card with continue with Google and continue with SSO (48px, on `surface.sidebar`), "or with your email", email and password fields (48px) with the forgotten password link, error callout `.bad.lg`, sign in (48px primary, full width).
- Under the card: the link to create an account.

## States

- **default**: As described in Variants.
- **hover**: Not applicable.
- **active**: Field focus; ↵ submits.
- **disabled**: Sign in, while the email or the password is missing.
- **loading**: Sign in disabled at .6 with `aria-busy`; fields read-only. No spinner.
- **error**: Callout `.bad.lg` with `role="alert"`: the email or the password does not match; it asks to check them and try again.

## Accessibility

- One `<h1>`; labeled fields with autocomplete; error announced as alert.

## Domain value

Sign in to the workspace. Example: support@acme.com at Acme.

## Platforms

- **web**: Public web (no session).
- **desktop**: The desktop app has its own sign-in window (see auth-card, desktop).
- **mobile**: Designed. Below 860px the access shell becomes one column with the panel as a 200px strip (150px mascot, no sentence).
