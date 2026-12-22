# escalate-panel

## Purpose

Escalate tab of Superpowers: whether it makes sense to escalate, why, and the form to do it.

## Variants

- Conclusion in one sentence (`.esbox`): with two signals or more, on `notes.background`, "It should be escalated" · "P1, frustrated customer and overdue SLA."; without signals, on `surface.sunken`, "No signs of urgency" · "You can escalate it anyway if you need help."; escalated, on `accent.soft`, "Escalated 12 min ago".
- Signals (`.sigs.flat`, no box): Priority · SLA · Sentiment · Confidence (as data), each with a color dot, its name and a mono value. Dots: `priority.*`; `sla.overdueBar`, `sla.atRisk`, `sla.escalation`, `sla.onTime`; `sentiment.frustrated`; the confidence-ring band. No value: `border.strong`.
- Form: "Escalate to" ([who receives escalations — pendiente de referencia]) · "Reason" (optional, "What does the next person need to know?") · "Use the Kairo summary", which fills the reason · full-width primary button "Escalate [ID]".
- How the person is alerted: [turnos y canales de aviso — pendiente de referencia].
- Already escalated: conclusion, signals and escalation-status in place of the form.
- Read only (final status): "Ticket resolved" · "These were the signals when it was closed." · no form.

## States

- **default**: "Reason" is empty.
- **hover**: As button and field.
- **active**: E from anywhere in the ticket opens this tab with focus on "Escalate to".
- **disabled**: If nobody can receive it, the button is at .6 and the panel says who to write to.
- **loading**: The button at .6 with `aria-busy`, keeping its size.
- **error**: Bad callout above the button: "It could not be escalated. The reason is still here."

## Accessibility

- The panel is the `role="tabpanel"` of the Escalate tab.
- Color never goes alone: every signal has its name and value in text. Fields carry `<label for>`.

## Domain value

A frustrated P1 from support@acme.com with an overdue SLA is escalated with its reason in one step.

## Platforms

- **web**: Triage app in the browser. Below 720px, 44px buttons. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
