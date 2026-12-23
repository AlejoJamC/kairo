# prompt-suggestions

## Purpose

Suggests what to ask the AI.

## Variants

- Initial: under "You can also ask" (12px `text.tertiary`), `.fu` pills with one to three questions of that ticket ("How long does the reversal take?", "Has this happened before?"). Without a ticket: "What is due first?" · "What keeps coming up today?".
- Follow-up (`.fu`): 28px pills under a finished answer (make it shorter, back to the full version, draft a first response, group with a similar ticket). After a draft: "Make it shorter", "Offer credit only"; an action follow-up ("Group with [ID]") opens its answer type.

## States

- **default**: As described in Variants.
- **hover**: `accent.line` border, `accent.soft` fill.
- **active**: Sends the question as if the agent had written it.
- **disabled**: No new follow-ups while the AI is answering.
- **loading**: Not applicable.
- **error**: Not applicable.

## Accessibility

- Each pill is a `<button>` named by the full question; a group follow-up triggers the action, not a question.
- Once pressed, focus moves to the ask-box field.

## Domain value

Each suggestion routes to an answer type: summary, draft, short draft, similar tickets, knowledge base.

## Platforms

- **web**: Triage app in the browser. Below 720px the pills are 40px with 13px text. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
