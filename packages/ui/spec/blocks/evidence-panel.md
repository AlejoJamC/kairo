# evidence-panel

## Purpose

Decisions and evidence: the trace of why the AI classified the ticket.

## Variants

- Panel (`.ev`) on `surface.sunken`, no border, after ticket-heading. Closed by default, also in AI Classification: the customer message is read first.
- Header (`.ev-head`, `<button aria-expanded>`, padding 10px 14px): chevron that rotates 90° when open · "Decisiones y evidencia" 500 · on the right (`.ev-sum`) the confidence ring and value, as data, and the decision: "Por revisar", "Confirmada por usted" or "Aprobada por la IA".
- Rows (`.ev-rows`, padding 6px 14px 10px). Each row (`.evrow`) is a grid `18px 96px minmax(0, 1fr) auto`, min height 32px, 12.5px: 14px icon · key in `text.tertiary` · value with optional sub-text · row action.
- Rows: Type (soporte · prospecto · interno · otro · spam) · Category (técnica · facturación · cuenta · general · n/a) · Priority (mono P1) · Urgency (alta · media · baja) · Tone (agresivo · frustrado · neutral · positivo) · Confidence (ring + mono value) · Decision (with the reason in the sub-text).
- Correct: Type, Category and Priority carry "Corregir" (`.qbtn.xs`, always visible). The value is replaced in the same row by chips with the options (`.evopt`) and the action becomes "Cancelar". Choosing one saves at once: "Corrección guardada. Kairo aprende de ella."
- Grouping a similar ticket is not here: it lives in queue-notice and next-step.
- Decision: "Aprobada por la IA" only when that company has already earned that ticket type for Kairo (90% correct over at least 30 reviews, counted in the 50 most recent of that type; sub-text "autonomía ganada en este tipo"). Otherwise "Por revisar" with "este tipo aún no tiene autonomía ganada". It is never explained by confidence: confidence decides nothing.
- Explanation under the rows: one or two sentences in 12.5/1.5 `text.secondary`, in the language of the email. No model names.
- Read only (final status): no row actions.
- Web sample (inside product-frame): header with the spark, "Triage Intelligence", the ID and the time; rows with the key in `label`; footer with "Wrong classification?", Reject and Confirm.
- Open decisions: TD-A, open or closed by default; TD-B, correct in two places or one.

## States

- **default**: Closed.
- **hover**: The header keeps its background; row actions take `surface.hover`.
- **active**: Correcting in the row. Afterwards the sub-text reads "corregido por usted".
- **disabled**: No row actions in read-only mode.
- **loading**: While Kairo classifies, five rows with the key and a 10px `.shim` bar at 40%; the header reads "Clasificando…". A value Kairo did not reach: "sin clasificar" with "Elegir".
- **error**: No trace: "No hay decisiones registradas para este ticket." in 12.5px `text.tertiary`. A correction that is not saved: "no se guardó" with "Reintentar" in its row.

## Accessibility

- Header is a `<button aria-expanded>` with `aria-controls` pointing to the rows.
- Rows are a description list: key in `<dt>`, value and action in `<dd>`.
- The confidence carries its accessible name ("Confidence 0.92"). Each action names its row in `aria-label`.

## Domain value

For a ticket from support@acme.com the agent opens the trace, sees soporte · facturación, P1, still to review because this type has not earned autonomy at Acme, and corrects the category in its row.

## Platforms

- **web**: Triage app in the browser. When the ticket pane is below 400px, the header shows only the ring and its value. Also on the public web, as the sample. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Public web: designed. App: not designed.
