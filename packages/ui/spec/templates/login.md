# login

## Purpose

Sign-in page of the public web. Source: web v0.5.3, Login.

## Variants

- Access shell (auth-card): accent panel on the left with the white logo, the mascot and the sentence; right column with ES / EN, content and footer.
- Title "Inicie sesión en Kairo" and subtitle; access card with "Continuar con Google" and "Continuar con SSO" (48px, on `surface.sidebar`), "o con su email", email and password fields (48px) with "¿La olvidó?", error callout `.bad.lg`, "Iniciar sesión" (48px primary, full width).
- Under the card: "¿Aún no tiene cuenta? Empiece gratis".

## States

- **default**: As described in Variants.
- **hover**: Not applicable.
- **active**: Field focus; ↵ submits.
- **disabled**: Not applicable.
- **loading**: "Iniciar sesión" disabled at .6 with `aria-busy`; fields read-only. No spinner.
- **error**: Callout `.bad.lg` with `role="alert"`: "El email o la contraseña no coinciden. Revíselos e inténtelo de nuevo."

## Accessibility

- One `<h1>`; labeled fields with autocomplete; error announced as alert.

## Domain value

Sign in to the workspace. Example: support@acme.com at Acme.

## Platforms

- **web**: Public web (no session).
- **desktop**: The desktop app has its own sign-in window (see auth-card, desktop).
- **mobile**: Designed. Below 860px the access shell becomes one column with the panel as a 200px strip (150px mascot, no sentence).
