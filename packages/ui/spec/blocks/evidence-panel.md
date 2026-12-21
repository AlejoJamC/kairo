# evidence-panel

## Purpose

Decisions and evidence: the trace of why the AI classified the ticket.

## Variants

- Panel (`.ev`): `border.default`, `radius.panel`, `surface.panel`, `shadow.xs`, after ticket-heading.
- Header (`.ev-head`, `<button aria-expanded>`, padding 12px 14px): 14px chevron that rotates 90° when open · "Decisiones y evidencia" 500 · flexible space · proposal state in 12.5px `text.secondary` with ellipsis: "Por revisar" or "Aprobada por la IA".
- Rows (`.ev-rows`, `border.default` top border, padding 6px 14px 10px). Each row (`.evrow`) is a grid `18px 96px minmax(0, 1fr) auto`, min height 32px, 12.5px: 14px icon (`color.ok` check on decisions, `accent.default` arrow on the routing decision) · key in `text.tertiary` · value (mono when it is data; mono `.lnk` when it opens another ticket) + sub-text in `text.tertiary` with ellipsis ("corrected by you", "changed by you", "likely the same issue") · side column (`.aside`, right aligned): the row action, optional.
- Rows: Type (soporte · prospecto · interno · otro · spam, with the category-chip dot; action "Corregir" opens reclassify-popover anchored to the row) · Category (técnica · facturación · cuenta · general · n/a; corrected from the same popover) · Priority (mono P1; action "Cambiar" opens the priority menu of ticket-heading anchored to the row) · Urgency (alta · media · baja, separate from priority) · Tone (agresivo · frustrado · neutral · positivo) · Confidence (14px confidence-ring + mono value: the one the AI declares, as data; no action) · Similar (ticket ID as mono `.lnk` or "Ninguno"; action "Agrupar" when there is a similar ticket not grouped yet) · Decision ("Por revisar" or "Aprobada por la IA" + why in the sub-text).
- Decision: "Aprobada por la IA" only when that company has already earned that ticket type for Kairo (90% correct over at least 30 reviews, counted in the 50 most recent of that type; sub-text "autonomía ganada en este tipo"). Otherwise "Por revisar" with "este tipo aún no tiene autonomía ganada". It is never explained by confidence: confidence decides nothing.
- Explanation: under the rows, the explanation that comes with the classification: one or two sentences in 12.5/1.5 `text.secondary`, in the language of the email.
- Footer on `surface.sunken`: spark + "Triage Intelligence" in `accent.ink` 500 + the version of the rules and instructions that produced the decision, in mono ("[versión — pendiente de referencia]"). No model names.
- Row action: `.qbtn.xs` in `text.tertiary` (`text.primary` on hover), always visible, at most one per row. Row actions do the same as their counterparts in the ticket header; no action exists only here.
- Read only (final status): no row actions.
- Web sample (inside product-frame): header with the spark, "Triage Intelligence", the ID and the time; rows with the key in `label`; footer with "Wrong classification?", Reject and Confirm.

## States

- **default**: Expanded.
- **hover**: The header keeps its background; row actions take `surface.hover`.
- **active**: Collapsed or expanded via the header. With a popover opened from a row, its action stays in hover. After a correction or change, the row sub-text reads "corrected by you" or "changed by you".
- **disabled**: "Agrupar" is not shown when the ticket is grouped; in read-only mode there are no row actions.
- **loading**: While Kairo classifies, five skeleton rows (`.shim`, 10px, 45–70% width) and the header shows no state.
- **error**: Trace unavailable: the body shows a bad callout with Retry (secondary sm); the footer stays.

## Accessibility

- Header is a `<button aria-expanded>` with `aria-controls` pointing to the rows.
- Rows are a description list: key in `<dt>`, value and action in `<dd>`.
- The confidence carries its accessible name ("Confidence 0.92"). Each action names its row in `aria-label` ("Correct classification", "Change priority", "Group with [ID]").
- The explanation is normal text after the rows.

## Domain value

For a ticket from support@acme.com the agent sees soporte · facturación, P1, alta, frustrado, still to review because this type has not earned autonomy at Acme; corrects the type from the row and groups it with the similar ticket.

## Platforms

- **web**: Triage app in the browser and the public web. Below `layout.breakpoint` the grid becomes `18px 84px minmax(0, 1fr) auto` and the sub-text hides when it does not fit.
- **desktop**: Triage desktop app, same component.
- **mobile**: Public web: designed. App: not designed.
