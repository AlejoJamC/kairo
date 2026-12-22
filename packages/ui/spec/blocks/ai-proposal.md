# ai-proposal

## Purpose

Proposal of the AI for one ticket, to confirm or reject. Every answer is a review: with them Kairo measures its precision on that ticket type for that company, and stops asking only once it has earned it (90% correct over at least 30 reviews, counted in the 50 most recent of that type).

## Variants

- Strip above ticket-bar, only in AI Classification › To review (`.aip`, `accent.soft`, padding 14px 20px, 10px gap, no border):
  1. 13px spark · "Propuesta de la IA" 600. No model name: the interface never names models.
  2. 26px key–value chips (chip): Type · Category · Priority · Urgency · Tone, key in `text.tertiary`, value in `text.primary` 500, with the panel names (`prospecto`, `técnica`, `alta`, `frustrado`…); and the Confidence chip with a 14px confidence-ring and the mono value, as data. A missing field shows —.
  3. Classification explanation: one or two sentences in 12.5/1.5 `text.secondary`, in the language of the email.
  4. Actions: Confirm (primary, check) and Reject (secondary), which opens reclassify-popover to say what was right. Reject has no key: R is Resolve.
- Confidence is the one the AI declares. It is stored and shown as data with two decimals (0.73), the same in the row, the trace and the proposal. It decides nothing: it neither approves nor sends to review; what decides is the measured precision against people's reviews.
- Open decision TD-C: Reject opens the correction or moves to the next ticket.
- Web compact: card with header, `.prop.sm` rows with the key in `label` and the explanation; footer on `surface.sunken` with Reject (R) and Confirm (⌘↵).

## States

- **default**: As described in Variants. Missing fields shown as —.
- **hover**: Button hovers.
- **active**: On Confirm or Reject the strip disappears, the ticket leaves To review, the queue selects the next one and a toast says "[ID] · proposal confirmed" or "… rejected".
- **disabled**: While the answer is saved, both buttons are disabled.
- **loading**: While the proposal is computed, the chips are replaced by three 26px pill skeletons (`.shim`) and both buttons are disabled at .6. After Confirm, the button stays disabled with `aria-busy` until the change is saved; no spinner.
- **error**: Proposal failed: a bad callout (`role="alert"`) replaces the chips with Retry (secondary); Confirm is hidden and Reject stays. If saving fails, the strip stays and says "No se pudo guardar. Intente de nuevo." in `color.bad-ink`, above the buttons.

## Accessibility

- The strip is a `region` named "Propuesta de la IA"; chips are text, the ring is decorative and its value is written.
- Confirm and Reject name the action; when it finishes, focus moves to the next row of the queue.

## Domain value

A person confirms or rejects what the AI classified. Ticket types: support, prospect, internal, other, spam (`packages/types`).

## Platforms

- **web**: Triage app in the browser. Below 720px the chips wrap and the buttons are 44px. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
