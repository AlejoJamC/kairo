# slash-commands

## Purpose

Command menu of the assistant: opens when / is typed at the start of ask-box. Distinct from command-palette (⌘K, the whole app): it only holds the answer types of the assistant.

## Variants

- Menu: popover 12px from each edge of the panel, opening upward over ask-box.
  - Header (`.mmenu-head`): "COMMANDS" in `label` · flexible space · "@ adds context" in mono 10.5px `text.tertiary`.
  - List (padding 5px, 1px gap): 38px menu items with a 10px gap: 22px icon (6px radius, `accent.ink` on `accent.soft`) · the command in mono 12px `text.primary` with its description in 12px `text.tertiary` and ellipsis below. The highlighted item carries `.hl`.
  - Footer (`.mmenu-foot`): kbd ↑ ↓ "navigate" · kbd ↵ "choose" · kbd esc "close".
- Commands, in this order:
  - /summarize: "Summarizes the ticket and the sentiment".
  - /draft: "Draft in brand tone".
  - /similar: "Similar tickets, open and resolved".
  - /policy: "Searches the knowledge base".
  - /group: "Groups with a similar ticket".

## States

- **default**: Closed. Opens when / is the first character; while open, ask-box shows its focus state.
- **hover**: Item takes `surface.hover`.
- **active**: ↑ ↓ move `.hl`; ↵ chooses and opens that answer type in assistant-turn; esc closes.
- **disabled**: Not designed (no ticket open).
- **loading**: Not applicable.
- **error**: Not designed (no matches).

## Accessibility

- As mention-menu: `role="listbox"` with `aria-label="Assistant commands"`, items `role="option"` with `aria-selected`; the textarea keeps focus with `aria-controls` and `aria-activedescendant`.

## Domain value

Each command asks for one answer type of assistant-turn, the same types a free question is routed to.

## Platforms

- **web**: Triage app in the browser.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed. Below 980px the app panes stack to full width.
