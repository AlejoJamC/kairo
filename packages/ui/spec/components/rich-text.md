# rich-text

## Purpose

Inline marks shared by the assistant, thread, notes and notifications.

## Variants

- Bold (`.b`): 600 in `text.primary`.
- Code (`.code`): mono 12px on `surface.hover`, radius xs; IDs and order numbers.
- Mention (`.mchip`): mentions scale; `.mchip.me` for the current user.
- Citation (`.cite`): the source of an AI statement, at the end of the sentence. See citation.
- Paragraph: 13/1.6 in `text.secondary` in the assistant; the size of the container in the thread and the notes.
- Bullet: 4px `accent.default` dot, aligned to the first line.

## States

- **default**: As described in Variants.
- **hover**: Only the citation, which takes `accent.soft`.
- **active**: Only the citation, which opens its preview.
- **disabled**: Not applicable.
- **loading**: Writing: AI text appears word by word (`.gw`, 260ms per word, one every 40ms), without a caret. When it stops or ends, the text is complete. With `prefers-reduced-motion: reduce` it appears whole.
- **error**: Not applicable: the piece that contains it says it.

## Accessibility

- Marks keep semantic HTML (`strong`, `code`). Bullets are `<ul>` and `<li>`; the dot is decorative.
- Weight and color are never the only cue: a mention always carries the @.

## Domain value

AI answers, ticket-brief, customer thread, internal notes and mention excerpts.

## Platforms

- **web**: Triage app in the browser. Below 720px the containing piece sets the size.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
