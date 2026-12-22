# article-editor

## Purpose

Editor of one knowledge item: review a Kairo proposal (draft), edit what is published or, as the secondary path, write a new article. A 440px panel next to knowledge-list: it is reviewed without losing the list.

## Variants

- Column with padding 18px 16px and a 14px gap; actions fixed at the foot.
  1. State and class: "borrador" (`.tag.draft`) or "publicado" · class in a chip: hecho del negocio · política · excepción · artículo.
  2. Title (field) and content (`textarea.field.body`, 14/1.65).
  3. Where it comes from: the citation of the email or ticket in a block on `surface.sunken`, with its citation, and the validation: "Cita verificada" in `color.ok-ink`, or the warning in `sla.alertLabel`: "La cita no coincide con la fuente", "La fuente no respalda todo lo que se afirma", "Contradice algo que la empresa ya aprobó". A hand-written article says "Escrito por [Nombre]".
  4. Foot (`border.default` top border): draft, "Descartar" · "Guardar" · "Publicar"; published, "Guardar".
- At the end, a neutral callout: "Solo el conocimiento publicado se usa al responder, siempre con la referencia de dónde salió."
- Draft (Kairo proposal): with Source and Validation; actions Discard · Save · Publish.
- Published: with its values; action Save.
- New article (secondary path): empty title and content, class "artículo", no Source or Validation; actions Discard · Save · Publish.

## States

- **default**: As described in Variants.
- **hover**: Controls only.
- **active**: Fields in focus as field.
- **disabled**: Save and Publish stay disabled while the title or content is missing; Save also while there are no changes.
- **loading**: On open, `.shim` in the title (24px at 50%) and in the content (five 12px bars); on save or publish, the button is disabled (opacity .6) with `aria-busy="true"`, keeping its size.
- **error**: If saving or publishing fails, a bad callout above the body ("No se pudo guardar. Inténtelo de nuevo.", `role="alert"`). On success a toast says "Guardado" or "Publicado" and the view returns to the list. Leaving with unsaved changes, and discarding a draft, ask for confirmation in a popover anchored to the foot: "¿Descartar los cambios?" + "Descartar" in `color.bad-ink`.

## Accessibility

- The panel is an `<aside>` named "Editar borrador", "Editar conocimiento" or "Nuevo artículo".
- Every property has its label; the validation is text.
- ⌘↵ saves; esc does not leave the editor.

## Domain value

A person decides what Kairo may reuse: drafts become knowledge only when someone publishes them. The four roles can edit, publish and discard.

## Platforms

- **web**: Triage app in the browser. From 720 to 1239px it is a 440px drawer; below 720px, full screen. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
