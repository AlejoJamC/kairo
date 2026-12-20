# field

## Purpose

Text input, select or textarea with its label.

## Variants

- App: 36px (`size.field`), `surface.sunken`, `border.default`, `radius.field`, 13px; label above in the `label` style. Focus: `accent.line` border + `accent.soft` halo.
- With unit: input inside the field container, unit in mono `text.tertiary` (min).
- Web (`.field.md`): 48px (`size.web-xl`), radius 14px (`radius.field-lg`), 15px text, padding 0×16; `select` 48px and `textarea` with padding 12×16, min height 88px, grows vertically. Label in `.flabel` (13px/500 in `text.primary`, 8px bottom margin). Placeholder in `text.tertiary`. `[readonly]` goes to `surface.hover` with `text.secondary` (invitation email). Source: web v0.5.3 (access and wizard).
- Web help and counter: under the field, a `.fmeta` row (8px above): help `.fhelp` in 13/1.45 `text.secondary` saying what the data is for or what happens if left empty, and on the right, only when the field has a limit, the counter `.fcount` in sans 13px `text.secondary` with tabular figures ("0 / 2500"). Help is linked with `aria-describedby`.
- Optional select (wizard industry): starts on the empty option ("Elija una industria (opcional)"), never preselected; "(opcional)" goes in the label, not only in the placeholder. Options come from `packages/types` (`industry.ts`): Atención al cliente, Financiera, Tecnología, Derecho, Contable, Otro.
- There is no range control: the confidence threshold slider is removed, because no threshold can be set by hand.

## States

- **default**: As described in Variants.
- **hover**: `border.strong`.
- **active**: Focus: `accent.line` border + `accent.soft` halo.
- **disabled**: Opacity .6; read-only uses `surface.hover`.
- **loading**: Not applicable.
- **error**: Errors are reported in a callout under the form with `role="alert"`; on the web `.callout.bad.lg` without shadow.

## Accessibility

- Every field has a visible label (`.flabel` on the web) linked by `for`/`id`.
- Help and counters are linked with `aria-describedby`.

## Domain value

Sign-in and invitation forms, workspace settings, and the wizard industry and context fields.

## Platforms

- **web**: Triage app in the browser and public web (web variant).
- **desktop**: Triage desktop app, same component.
- **mobile**: Public web: designed. App: not designed.
