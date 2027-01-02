# status-label

## Purpose

Dot and word that say how something that runs on its own is doing: a channel, a run, a delivery, a person.

## Variants

- Main (`.state.main`): the state is what was being looked for. Sans 13px, 7px dot. What goes well, in `text.primary`; what does not, in its color and 500.
- Neutral (`.state`): the state goes with another piece of data. Mono 12px in `text.tertiary`, 6px dot. It is the one of member-row and knowledge-list, and the one of a time ("2 min ago").
- Tones:
  | Tone | Dot | Text in the main variant | Examples |
  |---|---|---|---|
  | `.ok` | `color.ok` | `text.primary` | Up to date · Finished · Delivered |
  | `.warn` | `color.warn` | `color.sla-alert-ink` | Delayed |
  | `.bad` | `color.bad` | `color.bad-ink` | Failing · Failed · Not delivered |
  | `.off` | `data.none` | `text.tertiary` | Inactive · Waiting |
- Not this piece: the status of a ticket, with its menu, is status-chip; the SLA is sla-indicator; type and category are category-chip.

## States

- **default**: As described in Variants.
- **hover**: Not applicable.
- **active**: Not applicable.
- **disabled**: Not applicable.
- **loading**: A 12px tall `.shim` bar.
- **error**: When the state is unknown, —. Never "Failing": that is a known state.

## Accessibility

- The dot is decorative: the word is always there. On `surface.panel`: `color.bad-ink` 5.53:1, `color.sla-alert-ink` 5.02:1, `text.tertiary` 5.2:1.

## Domain value

The channel support@acme.com is up to date, an evaluation run failed, a teammate is away.

## Platforms

- **web**: Triage app and Kelan in the browser.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
