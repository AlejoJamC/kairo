# ticket-bar

## Purpose

Top bar of the ticket: where the agent is, the position in the queue and the ticket status.

## Variants

- Bar (`.tbar`): 52px, padding 0 10px 0 20px, `border.default` bottom border, on `surface.panel`, single line, 8px gap. Left to right:
  1. Breadcrumb: view name in `.crumb` (12.5px `text.tertiary`, truncates first) · 12px chevron · ticket ID in `.crumb-id` (mono 12px/500).
  2. Position: `.cnt` "n / m" in the visible list.
  3. Notes, when there are any: team badge as a button, "1 NOTE" / "N NOTES". Opens the Notes tab.
  4. Escalated, when it is: `.esc` as a button. Opens the Escalate tab.
  5. Flexible space.
  6. Status: status-chip with its 236px menu.
  7. Previous / next: two icon buttons with chevrons.
  8. Superpowers, only when the panel is hidden or in a drawer: secondary button with the 18px kairo-character and "Superpowers", ⌘⇧J.
- Ticket list hidden (⌘⇧F): the view name becomes a button with the list icon and a chevron that shows the list again. J, K and the arrows keep working.
- Read only (final status): in place of status-chip, a static chip with an 11px lock and "Read only"; no menu.
- Pending proposal (AI classification): the bar sits under ai-proposal, otherwise identical.

## States

- **default**: As described in Variants.
- **hover**: "N NOTES" strengthens its ring to `notes.label`; the rest as in their components.
- **active**: With the status menu open, the chip stays in hover.
- **disabled**: Previous on the first row and Next on the last one at .6.
- **loading**: The chip shows the chosen value at once; a toast confirms "[ID] → Acknowledged".
- **error**: The chip returns to the previous value and a toast explains it.

## Accessibility

- The breadcrumb is a `<nav aria-label="Path">` with the ID as `aria-current="page"`.
- The position carries visually hidden text "Ticket 1 of 9". "N NOTES" carries `aria-label` "View N internal notes".
- Previous / next: `aria-label` "Previous ticket" / "Next ticket" and `title` "K" / "J".

## Domain value

The agent knows at a glance that the open ticket is the first of nine in Triage, has two internal notes and is escalated.

## Platforms

- **web**: Triage app in the browser. From 980 to 1239px Superpowers is a drawer opened from its button; from 720 to 979px the queue is one too, opened from the view name. Below 720px: 56px high with back to the queue · ID · status · Superpowers. When the ticket pane drops below 500px, the view and the position hide first. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
