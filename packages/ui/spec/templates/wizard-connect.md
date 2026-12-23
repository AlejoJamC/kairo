# wizard-connect

## Purpose

Wizard step 1, Connect.

## Variants

- Header `.wz-head`: 72px, `surface.page`, no border, padding 0×32, three-column grid: logo (24/20/8) · stepper centered · exit (`.qbtn.wz-exit`, 40px, 15px, pill, `text.secondary`). Stepper on step 1 of 3.
- Body: main column `.wz-main` (padding 72×48) → `.wz-col` max 600px, 32px gap, always aligned to the top; title `.wz-h1` 56px/600 (line height 1.02, tracking −0.04em) + body 17px `text.primary`; notes `.wz-note` 15px `text.secondary`. The title never centers vertically: it falls on the same point in the three steps, and the primary action is visible without scrolling in a 768px high window. Side panel `.wz-aside`, 360–520px wide (padding 24, 24, 24, 0): `.wz-aside-in` is an `accent.default` panel with `radius.stage` (28px), padding 48×40, white texts; section title `.wz-sec` 17px/600; the preview is product-frame (wizard variant) sticking out 28px past its left edge with `shadow.pop`; the 200px mascot sits bottom right.
- Content: title, body text, connect Gmail (`.pbtn.lg`, 48px), a note that says Kairo does not modify or delete emails and can be disconnected at any time, permission-list collapsed with the lock and 2 permissions (read the mailbox, send email from it; both required), and the note that WhatsApp is in development.
- Side panel: how the inbox will look + product-frame with three compact ticket-row items + a note that marks them as an example.
- There is no channel choice on this step: choice-card and segmented are not used.

## States

- **default**: As described in Variants.
- **hover**: Not applicable.
- **active**: Not applicable.
- **disabled**: Not applicable.
- **loading**: Connect Gmail disabled at .6 with `aria-busy` while the provider opens.
- **error**: Callout `.bad.lg` above the action if the connection fails.

## Accessibility

- `<main>` with the content and `<aside aria-label>` with the preview (`data-ui`); the side panel repeats information and has no actions of its own. The mascot is decorative.
- The title and body are an `aria-live="polite"` region when the title changes on its own.
- Monospace only inside the `data-ui` pieces of the side panel: confidence and age of ticket rows, kbd and category counts.

## Domain value

Connect the mailbox Kairo will read. Today the channel is email (Gmail); WhatsApp is in development.

## Platforms

- **web**: Public web (no session).
- **desktop**: Not part of the desktop app design.
- **mobile**: Designed. Below 980px the side panel hides; below 720px the header padding is 16px, the content padding 40×16, title and figures 36px, and the stepper shows only dots.
