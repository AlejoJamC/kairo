# sla-policy-card

## Purpose

SLA policy of one priority in Settings › SLA by priority.

## Variants

- One card per priority (P1, P2, P3), stacked with a 20px gap under the page-header "SLA by priority" and its description: "How long a ticket can wait before it alerts, escalates or breaches."
- Card (`.setcard`): `surface.sidebar`, no border, `radius.dialog`, padding 18px 20px, 14px gap.
- Header (flex with wrap, 8px gap): 14px priority-glyph · title 600: "P1 · Urgent", "P2 · Normal", "P3 · Low" · flexible space · validation message (see States).
- Fields (four columns, 12px gap): field with the unit "min" inside (`.field.unit`). The label is one word, with a 7px square (`.slaq`) in the threshold color before it.
  - Breach: `sla.overdueBar`.
  - Minimum: `sla.minimumMarker`.
  - Alert: `sla.atRisk`.
  - Escalates: `sla.escalation`.
- Scale (`.sla-scale`, 6px gap to its legend): 8px bar on `sla.track` with three segments proportional to the maximum: on time up to the alert (`sla.onTime`), at risk up to the escalation (`sla.atRisk`), escalating up to the maximum (`sla.escalation`), and a 2px marker in `sla.minimumMarker` at the minimum. Mono 11px legend, 14px gap: "min 15 min" in `text.tertiary` · "alert 30 min" in `sla.alertLabel` · "escalates 45 min" in `sla.escalationLabel` · "breach 1 h" in `sla.breachLabel`.
- The same segments and colors are the states of sla-indicator in the queue and the ticket.

## States

- **default**: Saved values; the scale reflects the fields.
- **hover**: Only the fields (see field).
- **active**: While typing, the scale and the legend update at once. Hours show as "h" when the value is a multiple of 60 and with one decimal otherwise ("1.5 h").
- **disabled**: People who cannot change SLAs ([who can — pendiente de referencia]) see the fields read-only (`surface.hover`, `text.secondary`).
- **loading**: Fields show `.shim` and the bar stays empty.
- **error**: If the order is not minimum < alert < escalation < maximum, the header shows "The order must be minimum < alert < escalation < maximum" in 12px `color.bad-ink`, out-of-order fields take a `color.bad-line` border and Save changes is disabled.

## Accessibility

- Each field is `type="number"` with `min="1"`, its `<label for>` and the unit in `aria-describedby`.
- The color square is decorative; the threshold name is in the label.
- The scale is decorative (`aria-hidden`): the text legend gives the same values.
- The validation message carries `role="alert"`.

## Domain value

The owner of Acme sets P1 to a one-hour maximum, alert at 30 minutes and automatic escalation at 45, and sees the scale before saving.

## Platforms

- **web**: Triage app in the browser. Inside `.page.narrow`. Below 720px the fields go in two columns. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
