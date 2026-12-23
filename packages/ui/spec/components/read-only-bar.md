# read-only-bar

## Purpose

Takes the place of the composer at the foot of a ticket in a final status and says why nothing can be written.

## Variants

- Bar (`.robar`): full width of the ticket pane, no radius, `border.default` top border, `surface.sunken`, padding 14px 20px, 10px gap, centered: 13px lock (stroke 2) · "This ticket is resolved and read only." in 12.5px `text.tertiary` · "Reopen" (secondary), which returns the ticket to Triage.
- The only piece that replaces the composer. It is not a callout: no box and no radius.
- On the same screen, ticket-bar shows the "Read only" chip, ticket-heading uses its read-only variant, evidence-panel shows no row actions and escalate-panel hides its form.

## States

- **default**: As described in Variants.
- **hover**: Only "Reopen".
- **active**: After reopening, the composer comes back.
- **disabled**: Not applicable.
- **loading**: While the ticket loads, neither the composer nor this bar is shown. Reopening: the button at .6 with `aria-busy`.
- **error**: If the ticket status could not be loaded, the composer is not shown and the bar says "The ticket status could not be loaded." with the same lock.

## Accessibility

- `<div role="status">`: screen readers announce the text when the ticket opens.
- The lock is decorative; the text states the reason. Focus goes through "Reopen" and on to Superpowers.
- `text.tertiary` on `surface.sunken` is 4.98:1.

## Domain value

When the agent opens a resolved ticket from Acme, the foot of the ticket explains why there is no composer and lets them reopen it.

## Platforms

- **web**: Triage app in the browser, with the text limited to `layout.reading`. Below 720px, padding 14px 16px and the text may wrap. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
