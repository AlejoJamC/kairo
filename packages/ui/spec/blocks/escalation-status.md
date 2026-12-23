# escalation-status

## Purpose

Who has an escalated ticket, whether they saw it and why it was escalated. Takes the place of the form in the Escalate tab.

## Variants

- Block (`.esst`): "ASSIGNED TO" · 32px avatar · name · "Seen at 09:14" or "Not seen yet".
- The reason, on `notes.background`: it is internal.
- "Add context" (opens composer in Internal note mode) · "Remove escalation".
- How the person is alerted: [shifts and alert channels — pending reference].

## States

- **default**: As described in Variants.
- **hover**: The buttons.
- **active**: Removing the escalation brings back the form of escalate-panel.
- **disabled**: On a resolved ticket there are no actions: "This ticket is resolved. Reopen it to escalate."
- **loading**: A circle and two `.shim` bars.
- **error**: If it could not be removed, a toast says so and the state stays.

## Accessibility

- Whether it was seen is text, not only color.

## Domain value

The agent knows that a teammate already saw the escalated Acme ticket.

## Platforms

- **web**: Triage app in the browser. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
