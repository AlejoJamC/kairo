# slash-commands

## Purpose

Command menu of the assistant: opens when / is typed at the start of ask-box or when Commands is chosen in its + menu. Distinct from command-palette (⌘K, the whole app): it only holds the answer types of the assistant.

## Variants

- Menu: popover 12px from each edge of the panel, opening upward just above ask-box.
  - Header (`.mmenu-head`): "COMMANDS" in `label`, with no help text.
  - List (padding 5px, 1px gap): 40px items (`.slr`) with a 10px gap: 22px icon (6px radius, `accent.ink` on `accent.soft`) · the command in mono 12px `text.primary` with its description in 12px `text.tertiary` and ellipsis below. The highlighted item carries `.hl`.
  - Footer (`.mmenu-foot`): kbd ↑ ↓ "navigate" · kbd ↵ "choose" · kbd esc "close".
- Commands, in this order:
  - /summarize: "Summarizes the ticket and the sentiment".
  - /draft: "Draft in brand tone".
  - /similar: "Similar tickets, open and resolved".
  - /policy: "Searches Knowledge".
  - /group: "Groups with a similar ticket".

## States

- **default**: Closed. Opens when / is the first character; while open, ask-box shows its focus state.
- **hover**: Item takes `surface.hover`.
- **active**: ↑ ↓ move `.hl`; ↵ chooses and opens that answer type in assistant-turn; esc closes.
- **disabled**: No ticket open: each command that needs one reads "Open a ticket to use it"; only /policy stays active, already highlighted.
- **loading**: Not applicable.
- **error**: No match: "No command matches “/devol”" · "Press ↵ to send it as a question." A command that fails says so in its answer.

## Accessibility

- As mention-menu: `role="listbox"` with `aria-label="Commands"`, items `role="option"` with `aria-selected`; the textarea keeps focus with `aria-controls` and `aria-activedescendant`.

## Domain value

Each command asks for one answer type of assistant-turn, the same types a free question is routed to.

## Platforms

- **web**: Triage app in the browser. Below 720px it takes the width of the sheet, with 44px rows and no key footer. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
