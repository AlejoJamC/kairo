# knowledge

## Purpose

Knowledge of the workspace: what Kairo proposes to keep from support (business facts, policies, exceptions and articles) and what the company already published.

## Variants

- Shell: sidebar (Knowledge entry `.on`) · page view · status-bar.
- List view (`.page`): knowledge-list, with its page-header (count, description, secondary "Nuevo artículo"), the tabs Borradores / Publicados with search, and the table (knowledge, class, source, validation, updated).
- Editor view (`.page.narrow`): article-editor, opened from a row (review a draft: Discard · Save · Publish) or from "Nuevo artículo" (secondary path); back to the list with "Conocimiento".
- Empty: knowledge-list empty variants ("No hay borradores", without a primary button; "Nada publicado todavía").

## States

- **default**: List view with the All filter.
- **hover**: Not applicable.
- **active**: Editor view open.
- **disabled**: Not applicable: the four roles edit, publish and discard.
- **loading**: knowledge-list and article-editor in their loading states; the toolbar stays visible.
- **error**: knowledge-list error state with Retry; article-editor save error callout.

## Accessibility

- One `<h1>` per view: the page-header title in the list, the visually hidden title in the editor.

## Domain value

Kairo proposes Acme's refund policy from the resolved tickets, with the citation of the email it came from; a person publishes it, and from then on the assistant cites it in drafts.

## Platforms

- **web**: Triage app in the browser. Below `layout.breakpoint` the table keeps knowledge and validation only and the editor goes to one column.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
