# citation

## Purpose

Inline reference inside an AI answer: where the statement it closes comes from.

## Variants

- Citation (`.cite`): 17px high, padding 0 5px, margin 0 1px, radius xs, `surface.hover`, mono 10.5px in `text.secondary`, raised 1px from the baseline, no wrap. Placed at the end of the sentence.
- Text: the short ID of the source, never a phrase: "thread" (the current ticket), "KB-014" (an article), "[ID]" (another ticket). The title gives the detail: "Duplicate charge and reversal policy", "Duplicate charge on monthly invoice · 0.94".

## States

- **default**: As described in Variants.
- **hover**: `accent.soft` fill and `accent.ink` text.
- **active**: Opens a preview (`.cpop`, 300px popover): ID and state, title, the cited fragment and "Open in Knowledge" (or the ticket).
- **disabled**: No access (`.cite.off`): text, not a link, with the title "You do not have access to this source".
- **loading**: A 46×16px `.shim` bar while the citation is verified.
- **error**: The source was deleted or the citation does not match (`.cite.bad`): `color.bad-ink` on `color.bad-soft` and, below the paragraph, "The source is no longer available. Check this before you send it." The same notice appears when the draft is inserted.

## Accessibility

- A real `<a href>` with `title`; its accessible name is "Source: KB-014, Duplicate charge and reversal policy".

## Domain value

The source goes in the text where it is used, and the footer of the answer only counts the sources ("2 sources"), with no model name.

## Platforms

- **web**: Triage app in the browser. Below 720px the preview is a bottom sheet. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
