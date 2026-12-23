# auth-handoff

## Purpose

Session handoff from the public web to the app.

## Variants

- Full-page `accent.default` with white text: 72px header with the white logo and ES / EN; centered 420px column, 32px gap: 220px mascot, title and subtitle (live region), progress-steps wait variant in a white card.
- Steps: verifying the session, preparing the workspace, opening Triage (web) or opening the desktop app (desktop destination).
- Finished: a title that says it is ready (or that Kairo opened on the desktop), the white button that goes to Triage or opens Kairo (`.pbtn.lg.white`) and the fallback to continue in the browser.

## States

- **default**: As described in Variants.
- **hover**: Not applicable.
- **active**: Not applicable.
- **disabled**: Not applicable.
- **loading**: The active step is a 14px round skeleton dot; no spinner.
- **error**: If it does not move on, the fallback link continues in the browser.

## Accessibility

- Title and subtitle in `aria-live="polite"`; the steps are an `<ol>`.

## Domain value

Takes the person from sign-in into their Triage.

## Platforms

- **web**: Public web (no session).
- **desktop**: Destination: opens the desktop app.
- **mobile**: Designed. Full width with 16px margins.
