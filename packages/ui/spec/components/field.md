# field

## Purpose

Text input, select or textarea with its label.

## Variants

- App: 36px (`size.field`), `surface.sunken`, `border.default`, `radius.field`, 13px; label above in the `label` style (`.lab`), 6px gap. Without a visible label, a visually hidden one. Technical values (URL, minutes) in mono.
- With unit: input inside the field container, unit in mono `text.tertiary` (min).
- Web (`.field.md`): 48px (`size.web-xl`), radius 14px (`radius.field-lg`), 15px text, padding 0×16; `select` 48px and `textarea` with padding 12×16, min height 88px, grows vertically. Label in `.flabel` (13px/500 in `text.primary`, 8px bottom margin). Placeholder in `text.tertiary`. `[readonly]` goes to `surface.hover` with `text.secondary` (invitation email).
- Web help and counter: under the field, a `.fmeta` row (8px above): help `.fhelp` in 13/1.45 `text.secondary` saying what the data is for or what happens if left empty, and on the right, only when the field has a limit, the counter `.fcount` in sans 13px `text.secondary` with tabular figures ("0 / 2500"). Help is linked with `aria-describedby`.
- Optional select (wizard industry): starts on the empty option, never preselected; "(optional)" goes in the label, not only in the placeholder. Options come from `packages/types` (`industry.ts`).
- There is no range control: no threshold can be set by hand.

## States

- **default**: As described in Variants.
- **hover**: `border.strong`.
- **active**: Focus: `accent.line` border + 3px `accent.soft` halo.
- **disabled**: Opacity .6; read-only uses `surface.hover`.
- **loading**: Not applicable.
- **error**: In the app, a bad callout or a line in `color.bad-ink` below the field; the text already written is kept. On the web, `.callout.bad.lg` without shadow under the form, with `role="alert"`.

## Accessibility

- Every field has a visible label (`.flabel` on the web) linked by `for`/`id`.
- Help, counters and errors are linked with `aria-describedby`. In error, `aria-invalid="true"`.

## Domain value

Sign-in and invitation forms, workspace settings, and the wizard industry and context fields.

## Platforms

- **web**: Triage app in the browser and public web (web variant). In the app, below 720px it is 44px high with 16px text. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Public web: designed. App: not designed.
