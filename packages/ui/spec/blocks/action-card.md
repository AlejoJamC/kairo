# action-card

## Purpose

Action Kairo prepares in another system (a refund in Stripe) for the agent to review and confirm. Kairo executes nothing on its own.

## Variants

- Card with `overflow: hidden`.
  - Header (padding 10px 12px, 8px gap): 22px icon (6px radius, `surface.hover`, stroke `text.secondary`) · action name 13px/600 ("Stripe refund") · status in mono 10.5px `text.tertiary` ("pending").
  - Data (padding 0 12px): rows of 30px minimum with a `border.default` divider on a 72px + rest grid, key in `text.tertiary`, value 12.5px. Technical values in mono: amount "$199.00 USD", charge "order #4729 · 2nd charge". The Policy row carries a check in `color.ok` + "Meets KB-014" + the condition in mono `text.tertiary` ("under $500").
  - Footer (`surface.sunken`, `border.default` top border, padding 10px 12px 12px, 10px gap): what gets recorded, in 12px `text.tertiary` ("Kairo records it in the Acme account note.") · "Discard" (28px `.gbtn`) on the left and the confirmation `.pbtn.sm` on the right, naming the action ("Confirm refund").
- Action that requires approval: Not designed.

## States

- **default**: Pending.
- **hover**: As button.
- **active**: Not designed.
- **disabled**: Not designed.
- **loading**: Not designed.
- **error**: Not designed.

## Accessibility

- Region with `aria-label` set to the action name. The rows are key–value pairs (`<dl>`).
- The policy check is decorative; "Meets KB-014" says it in text.

## Domain value

Read-only in the external system until the agent confirms; the answer footer says so ("Stripe · read-only until confirmed"). The AI text before the card says whether the action meets the policy and needs approval, and ends with "Review it before confirming:". The AI never confirms: the agent presses the button.

## Platforms

- **web**: Triage app in the browser.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed. Below 980px the app panes stack to full width.
