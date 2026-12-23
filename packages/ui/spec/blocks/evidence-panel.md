# evidence-panel

## Purpose

Decisions and evidence: the trace of why the AI classified the ticket.

## Variants

- Panel (`.ev`) on `surface.sunken`, no border, after ticket-heading. Closed by default, also in AI classification: the customer message is read first.
- Header (`.ev-head`, `<button aria-expanded>`, padding 10px 14px): chevron that rotates 90° when open · "Decisions and evidence" 500 · on the right (`.ev-sum`) the confidence ring and value, as data, and the decision: "To review", "Confirmed by you" or "Approved by AI".
- Rows (`.ev-rows`, padding 6px 14px 10px). Each row (`.evrow`) is a grid `18px 96px minmax(0, 1fr) auto`, min height 32px, 12.5px: 14px icon (`color.ok` check on decisions, `accent.default` arrow on the routing decision) · key in `text.tertiary` · value (mono when it is data) with optional sub-text in `text.tertiary` and ellipsis · row action.
- Rows: Type (support · prospect · internal · other · spam) · Category (technical · billing · account · general · n/a) · Priority (mono P1) · Urgency (high · medium · low) · Tone (aggressive · frustrated · neutral · positive) · Confidence (ring + mono value) · Decision (with the reason in the sub-text).
- Correct: Type, Category and Priority carry "Correct" (`.qbtn.xs`, always visible). The value is replaced in the same row by chips with the options (`.evopt`) and the action becomes "Cancel". Choosing one saves at once: "Correction saved. Kairo learns from it."
- Grouping a similar ticket is not here: it lives in queue-notice and next-step.
- Decision: "Approved by AI" only when that company has already earned that ticket type for Kairo (90% correct over at least 30 reviews, counted in the 50 most recent of that type; sub-text "autonomy earned for this type"). Otherwise "To review" with "this type has not earned autonomy yet". It is never explained by confidence: confidence decides nothing.
- Explanation under the rows: one or two sentences in 12.5/1.5 `text.secondary`, in the language of the email. No model names.
- Read only (final status): no row actions.
- Web sample (inside product-frame): header with the spark, "Triage Intelligence", the ID and the time; rows with the key in `label`; footer with "Wrong classification?", Reject and Confirm.
- Open decision TD-A: open or closed by default.
- Open decision TD-B: correct in two places or one.

## States

- **default**: Closed.
- **hover**: The header keeps its background; row actions take `surface.hover`.
- **active**: Correcting in the row. Afterwards the sub-text reads "corrected by you".
- **disabled**: No row actions in read-only mode.
- **loading**: While Kairo classifies, five rows with the key and a 10px `.shim` bar at 40%; the header reads "Classifying…". A value Kairo did not reach: "unclassified" with "Choose".
- **error**: No trace: "There are no decisions recorded for this ticket." in 12.5px `text.tertiary`. A correction that is not saved: "Not saved" with "Retry" in its row.

## Accessibility

- Header is a `<button aria-expanded>` with `aria-controls` pointing to the rows.
- Rows are a description list: key in `<dt>`, value and action in `<dd>`.
- The confidence carries its accessible name ("Confidence 0.92"). Each action names its row in `aria-label`.

## Domain value

For a ticket from support@acme.com the agent opens the trace, sees support · billing, P1, still to review because this type has not earned autonomy at Acme, and corrects the category in its row.

## Platforms

- **web**: Triage app in the browser. When the ticket pane is below 400px, the header shows only the ring and its value. Also on the public web, as the sample. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Public web: designed. App: not designed.
