# assistant-turn

## Purpose

The Kairo assistant in the Assistant tab: one conversation per ticket, built with pieces of the system.

## Variants

- Panel, top to bottom: tabs with Assistant active · assistant-header (44px; context-sources unfolds below it, outside the scroll) · conversation with scroll (padding 16px 16px 14px) · ask-box fixed at the foot.
- Ticket opened, no conversation yet: ticket-brief full · next-step · initial prompt-suggestions under "You can also ask", 20px apart. No greeting.
- No ticket open (⌘J from any view): 56px kairo-character · "Ask Kairo" · "With no ticket open, Kairo answers about your queue and your published knowledge." · "What is due first?" · "What keeps coming up today?". assistant-header is disabled and ask-box active.
- With conversation (18px gap): ticket-brief collapsed at the top.
- User turn (`.uturn`): bubble on the right on `surface.hover`, radius 16px 16px 4px 16px, 13.5/1.5, max 86% of the width.
- AI turn: avatar with the character (`.kav`, 26px `accent.default` circle) + column with an 8px gap: reasoning steps · answer in rich-text with inline citation · the result, when there is one: draft-card, which a person reviews before sending (action-card stays a marker: there is no external integration) · follow-ups · answer-actions. The last ones appear when the answer finishes, with a fade. No source-list block and no model name.
- Answer types and their steps:
  - Summary: Reading the ticket thread · Analyzing sentiment · Cross-checking the customer history.
  - Draft: Reading the thread · Applying the policy (KB-… · what it says) · Writing in brand voice. With draft-card. Follow-ups: "Make it shorter", "Offer credit only".
  - Similar tickets: Searching tickets (open + resolved). Can offer "Group with [ID]".
  - Knowledge: Searching published knowledge · Choosing what applies to this ticket. Only published knowledge is used, always with its reference. With no results it says so.
  - Action in another system: [Action in an external system — pending reference]; see action-card.
- Free questions are routed to one of the answer types; slash-commands asks for them directly.

## States

- **default**: As described in Variants.
- **hover**: Not applicable.
- **active**: Not applicable.
- **disabled**: Not applicable.
- **loading**: On opening the ticket, skeletons in the place of ticket-brief and next-step. Thinking: steps open, "Thinking…" with a skeleton dot and `accent.default` dots; ask-box keeps its field editable and shows Stop. Writing: steps open, "Writing…" with a skeleton dot and `color.ok` dots; the text appears word by word (`.gw`), no caret; when there will be a draft, draft-card shows its loading state. Done: steps collapse to a `color.ok` check and "Reasoned · N steps", which can be opened, and the result, the follow-ups and the foot appear. Stopped: the answer completes at once.
- **error**: Each piece says its own; a failed answer is reported by ask-box, which keeps the question.

## Accessibility

- Steps trigger is a button with `aria-expanded`.
- The conversation is `role="log"` with `aria-live="polite"`; each AI turn is announced when it finishes, not while it is written.
- The avatar is decorative.

## Domain value

A copilot with the thread, the customer history and similar tickets as context.

## Platforms

- **web**: Triage app in the browser. From 720 to 1239px in the Superpowers drawer; below 720px in its sheet. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
