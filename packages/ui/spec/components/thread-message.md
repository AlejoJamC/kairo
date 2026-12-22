# thread-message

## Purpose

One message in the ticket thread.

## Variants

- Message (`.msg`): 32px avatar, header and body; the time always on the right.
- Customer (`.msg-b`): name 600 and mono email in `text.tertiary` · body 14/1.65 directly on the background, with no card: it reads like an email.
- Team reply (`.bubble`): "sent" (`.tag.sent`) · 13.5/1.6 bubble on `accent.soft`.
- Internal note (`.bubble.nt`): "TEAM ONLY" · bubble on `notes.background` with a `notes.border` ring and `notes.text`; mentions as the mention mark of rich-text.
- Open decision TD-G: card around the customer message.

## States

- **default**: New messages fade in.
- **hover**: The time shows the exact date.
- **active**: Arriving from the Notes tab, the note is highlighted for 1.6s (`.bubble.hit`) with the label "FROM NOTES".
- **disabled**: Not applicable.
- **loading**: Two `.shim` bars inside the bubble.
- **error**: "Not delivered." in `color.bad-ink` with Resend. A message without text: "Message with no text. It has 1 attachment."

## Accessibility

- The thread is a list and each message an `<article>` named by author and time; the time is `<time datetime>`.
- "TEAM ONLY" is text, not color only.

## Domain value

Customer messages, sent replies and internal notes in one thread.

## Platforms

- **web**: Triage app in the browser. Below 720px the body is 15px and the customer email is hidden. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
