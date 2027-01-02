# checkbox

## Purpose

Checkbox to choose several options and radio to choose one.

## Variants

- Control (`.cb`, a real `<input>`): 16px, 1.5px border in `text.tertiary`, `surface.panel` fill; `radius.xs` for the checkbox and `radius.pill` for the radio. With its text in a `<label class="cbl">` (13px, 10px gap).
- Checkbox: checked, `accent.default` with the check in `text.onAccent`.
- Indeterminate: `accent.default` with a dash. Only in the one that chooses all the rows of a data-table.
- Radio: chosen, `accent.default` with a 6px dot in `text.onAccent`. Always in a group of two or more, with one chosen.
- With an explanation: in the row variant of choice-card.
- To turn on or off something that applies at once, switch.

## States

- **default**: As described in Variants.
- **hover**: Border in `text.primary`.
- **active**: Checked.
- **disabled**: Opacity .6, no hover.
- **loading**: Not applicable: the change shows at once and is undone if it could not be saved.
- **error**: `aria-invalid="true"`, border in `color.bad`, and the reason below in `color.bad-ink`.

## Accessibility

- Without text next to it, `aria-label` ("Select all"). A group goes in a `<fieldset>` with a `<legend>`, or in a named `role="radiogroup"`.
- The focus ring is the one of the system. The `text.tertiary` border is 5.2:1 on `surface.panel`.

## Domain value

Choose the tickets that go into a dataset, or the models an evaluation compares.

## Platforms

- **web**: Triage app and Kelan in the browser. Below 720px the drawing stays at 16px and the touch area becomes 44px. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
