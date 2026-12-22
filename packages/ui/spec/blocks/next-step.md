# next-step

## Purpose

The action Kairo recommends for the ticket, with its source.

## Variants

- Card (`.nstep`) on `field.blue`, `radius.dialog`, padding 14px 16px 16px, 12px gap, text in `text.onAccent`. The only filled color surface inside the panels: blue appears only when there is a recommendation to follow.
  - "Next step" 12px/500 · on the right the confidence in mono, as data: it does not decide what is recommended or whether anything happens.
  - What to do, 15px/600 ("Confirm the refund to Marta according to the policy"), and where it comes from, 12px ("Based on KB-014 and case KAI-892").
  - 32px actions: white primary (`.pbtn.white`, "Draft reply") and, when it applies, `.gbtn.clear` ("Group with KAI-…").
- Assistant tab: below ticket-brief when the ticket opens; once there is conversation it does not appear.
- By view: Awaiting customer proposes "Draft follow-up"; Escalated, "Draft update"; Resolved, "Create article draft".
- Wide (`.nstep.wide`), in Knowledge: 56px kairo-character · "Kairo prepared 3 drafts this week" · "Review the first".
- Neutral (`.nstep.off`, on `surface.sunken`): when there is no recommendation.

## States

- **default**: As described in Variants.
- **hover**: The buttons; the card does not change.
- **active**: Pressed: scale .97. "Draft reply" opens a draft a person reviews; no action executes anything by itself.
- **disabled**: While Kairo writes, the buttons at .6 with `aria-busy`.
- **loading**: Neutral, with `.shim` bars: the blue arrives with the content. Without a recommendation, neutral: "No recommendation for this ticket" · "There is no policy or similar case yet." · "Draft from scratch".
- **error**: Neutral: "The next step could not be worked out" · "You can write your reply in the meantime." · Retry.

## Accessibility

- Region with `aria-label="Recommended next step"`; the confidence is text. Focus ring in `text.onAccent`.

## Domain value

One recommendation with its source, for a person to accept or ignore.

## Platforms

- **web**: Triage app in the browser. Below 720px, 17px title and 44px buttons. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
