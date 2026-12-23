# card

## Purpose

Groups related content on a surface.

## Variants

- Card (`.card`): `border.default`, `radius.card`, `surface.panel`, `shadow.xs`. Inner padding of 16–22px by density: 18×22 in settings rows, 22 in forms. Inner rows are separated by `border.default` top borders, never nested cards.
- Settings (`.setcard`): on `surface.sidebar`, no border.
- Pending area: dashed `border.strong` container with bracketed placeholder text, no card.
- Form footer outside the card: `border.default` top border, 14px padding, Discard (secondary) and Save changes (primary) at 34px, right-aligned.
- Web cards without border or shadow, all with `border: 0` and `box-shadow: none`: plan `.card.pcard` (on `surface.sidebar`, `radius.card`, padding 32px; `.pcard.inv` inverted on `text.primary`, see plan-card); access `.card.acard` (white `surface.page`, `radius.sheet` 24px, padding 32px, see auth-card and status-panel); summary `.card.lsum` (on `surface.sidebar`, `radius.card`, padding 32px, see the legal template).
- The only web card with a shadow is the floating card that comes out of a color field (`.hc-l`, `.hc-r`, notes and drafts on a lilac panel, and the preview that sticks out 28px from the wizard side panel), with `shadow.pop`.

## States

- **default**: As described in Variants. It has no states of its own: the controls it holds react.
- **hover**: Not applicable.
- **active**: Not applicable.
- **disabled**: Not applicable.
- **loading**: Not applicable.
- **error**: Not applicable.

## Accessibility

- A card that groups titled content is a `<section aria-labelledby>`; otherwise, a `<div>`.
- Cards are not interactive by themselves; their content carries the semantics.

## Domain value

Groups settings, lists, plans and access forms.

## Platforms

- **web**: Triage app in the browser and public web. In the app, below 720px it takes the full width with 16px padding.
- **desktop**: Triage desktop app, same component.
- **mobile**: Public web: designed. App: not designed.
