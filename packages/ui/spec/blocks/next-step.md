# next-step

## Purpose

The action Kairo recommends for the ticket, below ticket-brief when the ticket opens.

## Variants

- Card: padding 12px 14px 14px, 10px gap.
  - Header: "NEXT STEP" in `label` · on the right the confidence in mono 11px with the bands of confidence-ring, as data, title "Recommendation confidence".
  - What to do: 13.5px/500, line height 1.4 ("Confirm the refund to Marta according to the policy"), and below where it comes from in 12px `text.tertiary` ("Based on KB-014 and case KAI-892").
  - Actions (6px gap, wrap): primary `.pbtn.sm` with icon ("Draft reply") and, when it applies, a secondary 28px `.gbtn` that exists on the ticket ("Group with KAI-…").

## States

- **default**: As described in Variants.
- **hover**: As button.
- **active**: An action opens its AI turn: Draft reply gives a draft answer with draft-card, which a person reviews before sending.
- **disabled**: Not applicable.
- **loading**: Not designed.
- **error**: Not designed.

## Accessibility

- Region with `aria-label="Recommended next step"`; the confidence is text.

## Domain value

One recommendation with its source. The confidence is shown as data; it does not decide what is recommended or whether anything happens. The actions execute nothing by themselves. Shown only when the ticket opens; once there is conversation it does not appear.

## Platforms

- **web**: Triage app in the browser.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed. Below 980px the app panes stack to full width.
