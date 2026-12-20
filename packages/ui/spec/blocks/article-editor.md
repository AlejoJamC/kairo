# article-editor

## Purpose

Editor of one knowledge item: review a Kairo proposal (draft), edit what is published or, as the secondary path, write a new article. A `.page.narrow` view opened from knowledge-list.

## Variants

- Top bar (flex, 8px gap): `.qbtn` with an arrow + "Conocimiento" (back to the list) · flexible space · actions by state: Draft: "Descartar" (`.gbtn`, 34px) · "Guardar" (`.gbtn`, 34px) · "Publicar" (`.pbtn`, 34px). Published: "Guardar" (`.pbtn`, 34px).
- Body (grid `minmax(0, 1fr) 280px`, 24px gap): main column with the title in `.field.title` (20/1.3/600, placeholder "Título") and the content in `textarea.field.body` (14/1.65, 16 rows, grows, placeholder "Escriba el contenido. Kairo lo usará como fuente al responder.").
- Side column: a card with padding 4×16 and prop-row entries: State ("borrador" with a `border.strong` dot or "publicado" with a `color.ok` dot) · Class (hecho del negocio · política · excepción · artículo, select) · Source (the citation of the email or ticket it came from, in a 12.5/1.5 `text.secondary` block with a 2px left `border.strong`, and the link to the source below, citation; a hand-written article says "Escrito por [Nombre]") · Validation ("cita verificada" with a `color.ok` dot, or the warning with a `color.warn` dot: "la cita no coincide con la fuente", "la fuente no respalda todo lo que se afirma", "contradice algo que la empresa ya aprobó") · Updated (mono date in `text.tertiary`).
- Under the card, a neutral callout: "Solo el conocimiento publicado se usa al responder, siempre con la referencia de dónde salió."
- Draft (Kairo proposal): with Source and Validation; actions Discard · Save · Publish.
- Published: with its values; action Save.
- New article (secondary path): empty title and content, class "artículo", no Source or Validation; actions Discard · Save · Publish.

## States

- **default**: As described in Variants.
- **hover**: Controls only.
- **active**: Fields in focus as field.
- **disabled**: Save and Publish stay disabled while the title or content is missing; Save also while there are no changes.
- **loading**: On open, `.shim` in the title (24px at 50%) and in the content (five 12px bars); on save or publish, the button is disabled (opacity .6) with `aria-busy="true"`, keeping its size.
- **error**: If saving or publishing fails, a bad callout above the body ("No se pudo guardar. Inténtelo de nuevo.", `role="alert"`). On success a toast says "Guardado" or "Publicado" and the view returns to the list. Leaving with unsaved changes, and discarding a draft, ask for confirmation in a popover anchored to "Conocimiento": "¿Descartar los cambios?" + "Descartar" in `color.bad-ink`.

## Accessibility

- The title is the view `<h1>` while editing (`aria-label` "Título" on the field and a visually hidden `<h1>` "Revisar borrador", "Editar conocimiento" or "Nuevo artículo").
- Every property has its label; the validation is text and its dot is decorative.
- ⌘↵ saves; esc does not leave the editor.

## Domain value

A person decides what Kairo may reuse: drafts become knowledge only when someone publishes them. The four roles can edit, publish and discard.

## Platforms

- **web**: Triage app in the browser. Below 980px one column: the property card goes under the content.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
