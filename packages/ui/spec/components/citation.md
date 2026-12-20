# citation

## Purpose

Inline reference inside an AI answer: where the statement it closes comes from.

## Variants

- Citation (`.cite`): 17px high, padding 0 5px, margin 0 1px, radius xs, `surface.hover`, mono 10.5px in `text.secondary`, raised 1px from the baseline, no wrap. Placed at the end of the sentence.
- Text: the short ID of the source, never a phrase: "thread" (the current ticket), "KB-014" (an article), "KAI-892" (another ticket). The title gives the detail: "Duplicate charge and reversal policy", "Duplicate charge on monthly invoice · 0.94".

## States

- **default**: As described in Variants.
- **hover**: `accent.soft` fill and `accent.ink` text.
- **active**: Opens the source. The destination is not designed.
- **disabled**: Not applicable.
- **loading**: Not applicable.
- **error**: Not designed.

## Accessibility

- A real `<a href>` with `title`; its accessible name is "Source: KB-014, Duplicate charge and reversal policy".

## Domain value

The source goes in the text where it is used, and the footer of the answer only counts the sources ("2 sources"), with no model name. It replaces the sources block under the AI turn.

## Platforms

- **web**: Triage app in the browser.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed. Below 980px the app panes stack to full width.
