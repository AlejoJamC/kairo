# knowledge-list

## Purpose

The Knowledge view: what Kairo proposes to keep from support and what the company already published. The heart of the view is that Kairo proposes knowledge from support; a person writing an article from scratch is the secondary path.

## Variants

- Four classes: business fact (what the company sells, where it delivers) · policy (how a return is handled) · exception (a different agreement with one client) · article (how a case was solved, written to reuse).
- Proposals come from the first-review emails (with them Kairo drafts the business profile), from the mail that keeps arriving and from the tickets the team resolves. Each arrives as a draft, with the citation of its source and a validation. A person edits, publishes or discards it. Only published knowledge is reused: in the related articles of each ticket, in the assistant answers and in drafts, always with the reference of where it came from.
- page-header with count and description: "Conocimiento" + total · "Lo que Kairo propone guardar a partir del soporte y lo que su empresa ya publicó." · secondary action `.gbtn` 34px "Nuevo artículo".
- Tabs (filter-pill): Borradores (default) · Publicados, each with its count · `.search` "Buscar conocimiento" (title and content).
- List (card with `overflow-x: auto`): header `.arow` in `label` style and one `button.arow` per item (grid `minmax(240px, 2.4fr) minmax(0, 1fr) minmax(0, 1.4fr) minmax(0, 1.2fr) .8fr`, 12px gap, padding 12×18, `border.default` top border, min width 820px): Knowledge (title 13px/500 + first line in 12.5px `text.tertiary`) · Class (static 20px chip) · Source (12.5px `text.tertiary`: "Correo · [remitente]", "KAI-… resuelto", "Primera revisión") · Validation (`.state`: "cita verificada" with a `color.ok` dot, or the warning with a `color.warn` dot: "la cita no coincide con la fuente", "la fuente no respalda todo" or "contradice algo aprobado") · Updated (mono 12px date in `text.tertiary`).
- A row opens the item in article-editor. Order: last updated first.
- Drafts empty: empty-state inside a dashed `border.strong` container (`radius.card`, padding 56×24): "No hay borradores" + "Kairo propone conocimiento a partir de los correos y de los tickets que su equipo resuelve. Las propuestas llegan aquí como borradores, con su fuente." No primary button.
- Published empty: "Nada publicado todavía" + "Publique un borrador para que Kairo lo use al responder."
- No results: one centered 13px `text.tertiary` row, padding 40×18: "Nada coincide con esta búsqueda."

## States

- **default**: Drafts tab.
- **hover**: The row takes `surface.hover`.
- **active**: The current tab with `.on`; search filters while typing.
- **disabled**: Not applicable: the four roles edit, publish and discard.
- **loading**: Five rows with two `.shim` bars (12px at 50% and 10px at 70%) in the first column.
- **error**: If the list does not load, "No se pudo cargar el conocimiento." in 13px `text.tertiary` + `.gbtn` "Reintentar".

## Accessibility

- Tabs are `role="tablist"` with `aria-label="Conocimiento"`.
- The list is a `role="table"`: the header row uses `role="columnheader"` and every row is a `<button>` with `aria-label` "[title], [class], [validation], updated [date]".
- The validation dot is decorative; the validation is text. Search has the visually hidden label "Buscar conocimiento".

## Domain value

Kairo keeps what the team learns while answering. No relevance threshold is shown: none is decided by the product.

## Platforms

- **web**: Triage app in the browser. Below 980px the row becomes `minmax(0, 1fr) auto` (knowledge and validation).
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
