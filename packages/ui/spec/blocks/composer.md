# composer

## Purpose

Reply and internal-note composer of a ticket.

## Variants

- Fixed at the foot of the ticket pane, `border.default` top border, padding 10px 20px 14px, max width `layout.reading`.
- Mode row (8px gap): mode segmented (Reply / Internal note, `role="tablist"`) · 12px hint in `text.tertiary` with ellipsis: "Sent to [customer email]" in Reply, "Visible only to your team" in Internal note · quick reply (bolt, only in Reply) and attach (clip) icon buttons. Above it there can be suggested-reply-notice.
- Note row (Internal note only, when there are mentions): mention chips of mention-menu · "will be notified" in `notes.label`.
- Textarea (`typography.reply`, `radius.card`, padding 10px 14px, 87px high) with its label and, below, the attachment-chip entries. Its height changes with the horizontal resizer, between 60px and 300px; a double press restores 87px. The height lasts while the composer stays on screen and is not saved. At 300px its top border meets the top border of the assistant box when that box is also fully open (see ask-box). Placeholder: "Reply to [client]…" or "Add an internal note. Type @ to mention…".
- Action row (6px gap): buttons with key (see button) "Acknowledge A", "Resolve R", "Escalate E" · flexible space · split Send.
- Reply mode: `surface.panel`; textarea on `surface.sunken` with `border.default`; Send on `accent.default` with its menu: "Send and await reply" ⌘↵ (what Send does) · "Send and resolve" ⌘⇧↵ · "Send and keep open".
- Internal note mode: container on `notes.background` with a `notes.border` top border, textarea on `surface.panel` with `notes.border`, the note row appears, and Send becomes `.send.note`: lock + "Add note", no menu. The note goes to the thread and the Notes tab; mentioned people get notified.
- Awaiting reply: opening a ticket from that view fills the textarea with a follow-up ("Hi [name], did you get a chance to see our last reply? We are here to help.") and the action row shows only "Escalate E": Acknowledge and Resolve do not apply while waiting for the customer.
- Final status: no composer; read-only-bar takes its place.
- Quick reply: 340px popover with the saved replies (name and first line) and "Manage replies" at the foot. Choosing one fills the field; a person reviews it before sending.
- Mentions: typing @ in Internal note opens mention-menu.
- Open decision TD-D: what Send does by default.
- Open decision TD-F: whether Acknowledge sends an email or only changes the status.

## States

- **default**: Reply mode, empty textarea, Send disabled.
- **hover**: As in segmented, button and icon buttons.
- **active**: Internal note mode. Focused textarea: `accent.line` border in Reply, `notes.label` in Internal note.
- **disabled**: Send and Add note at .6 while empty. No channel connected: the field is disabled, "Connect a channel to reply".
- **loading**: Sending: Send is disabled (opacity .6) with `aria-busy="true"`, keeping its size, no spinner; the textarea becomes read-only and the mode switch is disabled. On success the textarea empties and a toast confirms ("Reply sent to Acme", "Note added · [name] notified").
- **error**: Send failed: a bad callout above the action row, "It could not be sent. Your text is still here.", with Retry.

## Accessibility

- Textarea with a label that follows the mode ("Reply" / "Internal note"); the hint goes in `aria-describedby`.
- ⌘↵ sends; ⌘⇧↵ sends and resolves; N switches to Internal note from outside the textarea.
- The height handle is a focusable `role="separator"` named "Resize composer" with `aria-valuenow`, `aria-valuemin` and `aria-valuemax`. Up and down arrows change the height by 16px, shift by 64px; home and end jump to 60px and 300px.
- Buttons with a key carry `aria-keyshortcuts`. See mention-menu for the mentions keyboard.

## Domain value

Resolved tickets replace the composer with read-only-bar. The agent answers support@acme.com, or leaves an internal note for a teammate that the customer never sees.

## Platforms

- **web**: Triage app in the browser. Below 720px the buttons are 44px, with no keys and no handle, Acknowledge moves to the status menu, and the mode hint is read by assistive technology only. When the ticket pane is below 500px, the buttons lose their key. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
