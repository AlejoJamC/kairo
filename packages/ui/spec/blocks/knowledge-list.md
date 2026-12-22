# knowledge-list

## Purpose

The Knowledge view: what Kairo proposes to keep from support and what the company already published. The heart of the view is that Kairo proposes knowledge from support; a person writing an article from scratch is the secondary path.

## Variants

- Four classes: business fact (what the company sells, where it delivers) · policy (how a return is handled) · exception (a different agreement with one client) · article (how a case was solved, written to reuse).
- Proposals come from the first-review emails (with them Kairo drafts the business profile), from the mail that keeps arriving and from the tickets the team resolves. Each arrives as a draft, with the citation of its source and a validation. A person edits, publishes or discards it. Only published knowledge is reused: in the related articles of each ticket, in the assistant answers and in drafts, always with the reference of where it came from.
- page-header with count and description: "Conocimiento" + total · "Lo que Kairo propone guardar a partir del soporte y lo que su empresa ya publicó." · secondary action `.gbtn` 34px "Nuevo artículo". Below it, when there are drafts, the wide next-step: "Kairo preparó 3 borradores esta semana" · "Revisar el primero".
- Tabs (segmented): Borradores (default) · Publicados, each with its count · `.search` "Buscar por título o contenido".
- List (`.dtab`, a real table without a card, see data-table): Knowledge (title 13px/500 + first line in 12.5px `text.tertiary`) · Class (static 20px chip) · Source (12.5px `text.tertiary`: "Correo · [remitente]", "KAI-… resuelto", "Primera revisión") · Validation (`.state`: "cita verificada" with a `color.ok` dot, or the warning with a `color.warn` dot: "la cita no coincide con la fuente", "la fuente no respalda todo" or "contradice algo aprobado") · Date (mono 12px in `text.tertiary`).
- A row opens the item in article-editor, in a 440px panel next to the list. Order: last updated first.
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
- The list is a `<table>` with `<th scope="col">` headers and `<th scope="row">` on the title.
- The validation dot is decorative; the validation is text. Search has the visually hidden label "Buscar por título o contenido".

## Domain value

Kairo keeps what the team learns while answering. No relevance threshold is shown: none is decided by the product.

## Platforms

- **web**: Triage app in the browser. From 720 to 1239px the editor is a 440px drawer; below 980px the source hides; below 720px only title and validation. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
