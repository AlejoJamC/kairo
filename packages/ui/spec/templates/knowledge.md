# knowledge

## Purpose

Knowledge of the workspace: what Kairo proposes to keep from support (business facts, policies, exceptions and articles) and what the company already published.

## Variants

- Shell: sidebar (Knowledge entry `.on`) · page view · status-bar.
- List view (`.page`): knowledge-list, with its page-header (count, description, secondary "New article"), the wide next-step when there are drafts, the tabs Drafts / Published with search, and the table (knowledge, class, source, validation, updated).
- Editor: article-editor in a 440px panel next to the list, opened from a row (review a draft: Discard · Save · Publish) or from "New article" (secondary path).
- Empty: knowledge-list empty variants ("No drafts", without a primary button; "Nothing published yet").

## States

- **default**: List with the drafts tab.
- **hover**: Not applicable.
- **active**: Editor open next to the list.
- **disabled**: Not applicable: the four roles edit, publish and discard.
- **loading**: knowledge-list and article-editor in their loading states; the toolbar stays visible.
- **error**: knowledge-list error state with Retry; article-editor save error callout.

## Accessibility

- One `<h1>`: the page-header title. The editor is a named `<aside>`.

## Domain value

Kairo proposes Acme's refund policy from the resolved tickets, with the citation of the email it came from; a person publishes it, and from then on the assistant cites it in drafts.

## Platforms

- **web**: Triage app in the browser. From 720 to 1239px the editor is a drawer; below 720px the table keeps title and validation and the editor is full screen. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
