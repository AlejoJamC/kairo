# assistant-turn

## Purpose

Kairo Assistant conversation in the context panel.

## Variants

- Panel, top to bottom: tabs with Assistant active · assistant-header (44px; context-sources unfolds below it, outside the scroll) · conversation with scroll, padding 16px 16px 14px · ask-box fixed at the foot.
- Ticket opened, no conversation yet (20px gap): ticket-brief full · next-step · starter prompt-suggestions under "SUGGESTIONS", three questions specific to the ticket. No greeting: the panel opens with work done.
- Empty (no ticket, ⌘J from an empty queue): 34px circle on `accent.default` with the happy kairo-character (68% of the circle tall), no glow, name, "Agent copilot · knows this ticket", intro and starter suggestions. No ticket-brief and no next-step.
- With conversation (18px gap): ticket-brief collapsed at the top.
- User turn: bubble on the right on `surface.hover`, radius 12px 12px 4px 12px, 13.5/1.5, max 86%.
- AI turn: 24px avatar + column with a 10px gap, in this order: reasoning steps · answer in rich-text with its sources as inline citation · the result, when there is one: draft-card (assistant variant) or action-card · follow-ups · answer footer. The last three appear when the answer finishes, with a fade. There is no source-list block: sources are cited in the text and counted in the footer.
- Answer footer: `.ibtn.sm` Copy · Helpful · Not helpful · Regenerate, and on the right the provenance in mono 10.5px `text.tertiary` ("2 sources · [model]"; with an action, "Stripe · read-only until confirmed").
- Answer types and their steps:
  - Summary: Reading the ticket thread · Analyzing sentiment · Cross-checking the customer history.
  - Draft: Reading the thread · Applying the policy (KB-… · what it says) · Writing in brand tone. With draft-card. Follow-ups: "Make it shorter", "Offer credit only", "Prepare the refund".
  - Action: finds the object in the external system and checks the policy. With action-card. The text says what it found and whether it needs approval, and ends with "Review it before confirming:".
  - Similar tickets: Embedding the current ticket · Searching tickets (open + resolved). Can offer "Group with KAI-…".
  - Knowledge base: Searching the knowledge base · Filtering by relevance (threshold ≥ 0.80). With no results it says so and suggests writing an article.
- Free questions are routed to one of the answer types; slash-commands asks for them directly.

## States

- **default**: Empty state.
- **hover**: Not applicable.
- **active**: Not applicable.
- **disabled**: Not applicable.
- **loading**: Thinking: steps open, spinner, accent dots; ask-box keeps its field editable ("Type the next question…") and shows Stop in place of send. Writing: spinner, ok dots, text with caret, and the draft-card skeleton when the answer will carry a draft. Done: steps collapse to "Reasoned · N steps". Stopped: the answer completes at once.
- **error**: Answer failed: the reasoning step that failed gets a `color.bad` dot, and the turn shows a bad callout (`role="alert"`) with Retry (secondary sm). The question stays in the conversation.

## Accessibility

- Steps trigger is a button with `aria-expanded`; new blocks fade in.
- The conversation is `role="log"` with `aria-live="polite"`; each AI turn is announced when it finishes, not while it is written.
- The avatar is decorative. The footer buttons carry `aria-label`: "Copy answer", "Helpful answer", "Not helpful answer", "Regenerate answer".

## Domain value

A copilot with the thread, the customer history and similar tickets as context.

## Platforms

- **web**: Triage app in the browser.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed. Below 980px the app panes stack to full width.
