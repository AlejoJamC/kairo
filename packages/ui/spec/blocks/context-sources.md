# context-sources

## Purpose

What Kairo reads to answer on this ticket, with one switch per source. Unfolds below assistant-header when Context opens.

## Variants

- Panel (`.srcs`): padding 12px 14px 14px, 10px gap, `surface.sunken`, `border.default` bottom border, outside the conversation scroll.
  - Help line 12/1.45 in `text.tertiary`: "What Kairo reads to answer on this ticket."
  - List in a `surface.panel` box with `border.default` and `radius.input`. Each row (`.srcr`, padding 9px 12px, 10px gap, `border.default` divider): name 12.5px/500 in `text.primary` with the detail in mono 10.5px `text.tertiary` and ellipsis below · switch.
- Sources, in this order:
  - Ticket thread: "KAI-… · N messages". On.
  - Client: "[Client] · plan or "sin plan" · N tickets". On.
  - Knowledge: "N published". On.
  - Similar tickets: "N resolved". On.
  - Internal notes: "TEAM ONLY · N notes". Off. The row sits on `notes.background` with the name in `notes.text`.
- Internal notes notice: when Internal notes is on, an internal callout appears below the list (`notes.background`, `notes.border` inset, 13px lock in `notes.label`, 12/1.45 in `notes.text`): "Internal notes guide the reasoning, but they are never copied into a draft for the customer."

## States

- **default**: Closed.
- **hover**: The whole row is the click area: `surface.hover`.
- **active**: Open.
- **disabled**: While Kairo answers and on read-only tickets; the help line says why: "You can change these once Kairo finishes answering." A source without content turns off by itself and cannot be turned on ("nothing published yet", "none for now").
- **loading**: The names are fixed; only the detail loads.
- **error**: One source fails, not the panel: "could not be read · Retry". Kairo answers with the others and says so.

## Accessibility

- Each switch is `role="switch"` with `aria-checked` and `aria-label` set to the source name.
- The internal notes notice is plain text, not an alert.

## Domain value

Internal notes start off: they guide the reasoning but never reach a draft for the customer. assistant-header counts the sources that are on. Switching a source off affects only the next questions.

## Platforms

- **web**: Triage app in the browser. Below 720px the rows are at least 44px. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
