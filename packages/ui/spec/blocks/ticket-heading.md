# ticket-heading

## Purpose

Head of the ticket content: subject, editable classification and SLA.

## Variants

- Placed at the start of the reading column (`layout.reading`, padding 22px 28px), before evidence-panel, with a 12px gap between its three lines.
- Subject: `<h2 class="ttitle">` in `typography.ticket-title` (24/1.2/600, −0.02em), `text-wrap: balance`.
- Classification (flex with wrap, 6px gap):
  - Priority chip: `button.chip` in `text.primary` with a 12px priority-glyph, mono 11.5px/500 label ("P1") and an 11px chevron in `text.tertiary`. Opens the priority menu: 252px popover with one item per priority: glyph · label · what it means · its deadline: P1 "answer now" 1 h · P2 "today" 4 h · P3 "can wait" 24 h (the deadlines of Settings › SLA by priority); `.on` on the current one.
  - Type and category: two category-chip items, first the type ("soporte") and then the category ("facturación"). They are two different dimensions; a ticket has one value of each.
  - "Wrong classification?": ghost button `.qbtn.xs` in `text.tertiary` with a 12px flag. Opens reclassify-popover.
- SLA (when the SLA is known): sla-indicator, full variant.
- Editable: as above.
- Read only (final status): the priority chip is a static `<span class="chip">` without chevron or menu, and there is no "Wrong classification?".

## States

- **default**: As described in Variants.
- **hover**: The priority chip takes `border.strong`; "Wrong classification?" takes `surface.hover` with `text.primary`.
- **active**: With the menu or the popover open, the trigger stays in hover. Choosing another priority changes the glyph at once, a toast says "[ID] priority → P2", and the Priority row of evidence-panel shows "changed by you".
- **disabled**: Read-only variant: no interaction.
- **loading**: No classification yet: two `.shim` bars of 24×64px instead of the chips.
- **error**: If the priority change fails, it returns to the previous value and a toast explains it.

## Accessibility

- The subject is the `<h2>` of the ticket.
- Priority chip: `aria-haspopup="menu"`, `aria-expanded` and `aria-label` "Priority P1, change". The menu is `role="menu"` with `role="menuitemradio"` and `aria-checked`; arrows move, ↵ chooses, esc closes.
- Type and category chips are text; the color dot is decorative.

## Domain value

For a message from support@acme.com, the agent reads the subject, sees P1 support · technical and how long the first response has been overdue, and corrects any of them in place.

## Platforms

- **web**: Triage app in the browser. Below 720px, padding 16px, 22px subject and the chips wrap to several lines. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
