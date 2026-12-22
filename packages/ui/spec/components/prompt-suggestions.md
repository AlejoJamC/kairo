# prompt-suggestions

## Purpose

Suggests what to ask the AI.

## Variants

- Initial: under "Also ask" (12px `text.tertiary`), `.fu` pills with one to three questions of that ticket ("How long does the refund take?", "Has it happened to them before?"). Without a ticket: "What is due first?" · "What repeats today?". The `.starter` rows are no longer used in the assistant.
- Follow-up (`.fu`): 28px pills under a finished answer (make it shorter, back to the full version, draft a first response, group with a similar ticket). After a draft: "Make it shorter", "Offer credit only"; an action follow-up ("Group with KAI-…") opens its answer type.

## States

- **default**: As described in Variants.
- **hover**: `accent.line` border, `accent.soft` fill.
- **active**: Pressed: `accent.soft` fill with `accent.line` border while the question is sent, with `aria-busy`; no spinner.
- **disabled**: No new follow-ups while the AI is answering.
- **loading**: Not applicable.
- **error**: Not applicable.

## Accessibility

- Real buttons; a group follow-up triggers the action, not a question.

## Domain value

Each suggestion routes to an answer type: summary, draft, short draft, similar tickets, knowledge base.

## Platforms

- **web**: Triage app in the browser. Below 720px the pills are 40px with 13px text. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
