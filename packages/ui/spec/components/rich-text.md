# rich-text

## Purpose

Inline marks shared by the assistant, thread, notes and notifications.

## Variants

- Bold (`.b`): 600 in `text.primary`.
- Code (`.code`): mono 12px on `surface.hover`, radius xs; IDs and order numbers.
- Mention (`.mchip`): mentions scale; `.mchip.me` for the current user.
- Citation (`.cite`): the source of an AI statement, at the end of the sentence. See citation.
- Paragraph and bullet (4px accent dot). In the assistant, paragraphs are 13/1.6 in `text.secondary`.

## States

- **default**: As described in Variants.
- **hover**: Not applicable.
- **active**: Not applicable.
- **disabled**: Not applicable.
- **loading**: Writing: AI text appears word by word (`.gw`, 260ms per word, one every 40ms), without a caret. When it stops or ends, the text is complete. With `prefers-reduced-motion: reduce` it appears whole.
- **error**: Not applicable.

## Accessibility

- Marks keep semantic HTML (`strong`, `code`).

## Domain value

AI answers, ticket-brief, customer thread, internal notes and mention excerpts.

## Platforms

- **web**: Triage app in the browser.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed. Below 980px the app panes stack to full width.
