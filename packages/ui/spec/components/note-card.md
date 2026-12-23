# note-card

## Purpose

One internal note in the Notes tab. The whole card is a button that jumps to the note in the thread.

## Variants

- Card (`.ncard`) on `notes.background`, `radius.card`, no border: 24px avatar · author 600 · mono time in `notes.label` · body 13/1.55 in `notes.text` with mention marks.
- The tab: on top "3 notes on this ticket" and "New note" N, which goes to composer in Internal note mode; notes grouped by day ("Today", "Yesterday"), newest first; at the foot "Internal notes are never sent to or visible to the client."
- Unread mention (`.un`): 1.5px `accent.default` ring and the "MENTIONED YOU" tag. The outline is reserved for this case.
- `.note-card` stays as the internal box of general use (reason of an escalation, notices).
- Open decision SP-G: write the note in composer or inside the tab.

## States

- **default**: Read, no outline.
- **hover**: `notes.border` ring and "See in thread".
- **active**: Opening it marks the mention as read.
- **disabled**: On a resolved ticket there is no "New note".
- **loading**: Cards on `notes.background` with `.shim` bars. Empty: "No internal notes yet" / "Write the first one with N. Only your team can see them."
- **error**: "Not saved. Retry" on the note; the text is kept. If the list does not load: "Notes could not be loaded" / "They also appear in the thread."

## Accessibility

- Each note is a `<button>` named "Note by [Name], time: excerpt. See in thread".
- The unread mention is said in text, not only with the outline.

## Domain value

Internal notes are never sent to or visible to the customer.

## Platforms

- **web**: Triage app in the browser. Below 720px the text is 14px. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
