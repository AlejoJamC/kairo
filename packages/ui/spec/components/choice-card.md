# choice-card

## Purpose

Selects one option among two or more available options of equal weight, each with a name, an icon and an availability state.

## Variants

- Button of 88px minimum height, padding 14px, radius input, in a three-column grid; 20px icon (stroke 1.7), name, availability in mono.
- In a row (`.opt` inside `.opts`): when the options are a list and each one needs a line of explanation. A `<label>` with a radio (only one) or a checkbox (several), name 500 and detail in 12px `text.tertiary`. Padding 9px 12px, `radius.card`, 4px between rows, `surface.panel` over a `surface.sidebar` card.
- Below the grid, a mono 10.5px note for the channels that do not fit.
- Where it is used: in a row, in Kelan, when setting up an evaluation (which dataset, which models; model names are shown there, because whoever administers needs to know which model answered). As a card, no screen uses it. It is kept for a choice between two or more available options, for example several connectable email providers.
- Not used in the onboarding wizard: step 1 has a single available channel, connected with a primary button; channels that are not available go in a `.wz-note` below it (sans 15px `text.secondary`: WhatsApp, in development). Not used on the landing page either: its channel strip is chip items, not a choice.

## States

- **default**: Available, not selected: `surface.panel` with a `border.default` border, name 500 in `text.primary`.
- **hover**: Available, not selected: `border.strong` border and `surface.hover` fill. Row: `surface.hover`.
- **active**: Selected: `accent.soft` with `accent.line` inset, icon and check in `accent.ink`, name 600, "available" in mono `color.ok-ink`. Row: `accent.soft`.
- **disabled**: Coming soon: dashed `border.strong`, icon and text in `text.tertiary`, name 500 in `text.secondary`, "coming soon" in mono. Row: opacity .6.
- **loading**: Not applicable.
- **error**: Not applicable.

## Accessibility

- `<button aria-pressed>` inside a `<fieldset>` with a `<legend>` naming the choice.
- The check icon is `aria-hidden`; the selected state comes from `aria-pressed`, not color alone. In a row, from the radio or the checkbox.

## Domain value

Options that can be connected or chosen, each marked available or coming soon.

## Platforms

- **web**: Kelan in the browser, in a row: below 720px at least 44px tall. As a card, not placed on any screen.
- **desktop**: Not part of the desktop app design.
- **mobile**: Designed. Below 720px the grid collapses to one column.
