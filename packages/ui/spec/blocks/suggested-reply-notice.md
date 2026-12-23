# suggested-reply-notice

## Purpose

Says that Kairo already has a draft for this ticket. Goes inside composer, above the mode row.

## Variants

- Pill (`.sugg`, 36px on `accent.soft`): spark · "Kairo has a reply ready. Based on KB-014" · "Insert" · dismiss.
- Shown in Reply mode with an empty field and the Assistant tab out of view (panel hidden or on another tab). It never sends: "Insert" fills the field for a person to review.
- Open decision TD-E: show it whenever there is a draft.

## States

- **default**: As described in Variants.
- **hover**: Only the controls.
- **active**: After inserting or dismissing, the notice goes away.
- **disabled**: Not applicable.
- **loading**: Not applicable: it appears only when the draft exists.
- **error**: Not applicable.

## Accessibility

- `role="status"`. Dismiss carries `aria-label`.

## Domain value

The agent does not miss a draft for the Acme ticket while reading the client data.

## Platforms

- **web**: Triage app in the browser. Below 720px it is 44px high and hides the source. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
