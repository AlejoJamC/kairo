# progress-steps

## Purpose

Shows the steps of a process in progress: the session handoff of the public web and the reasoning steps of the assistant.

## Variants

- Wait (public web, AuthHandoff): on full-page `accent.default` (see auth-card, handoff): 220px mascot · title `.a-h1` + subtitle `.a-sub` in white, in an `aria-live="polite"` region · `<ol class="card acard">`: white card, no border or shadow, radius 24px, padding 12×20, rows min 52px at 15px, no dividers.
- Wait step state: done = `color.ok` check and "done" in sans 13px `text.secondary`; active = 14px round skeleton dot (`.shim.round`); pending = 6px dot in `border.strong` with the text in `text.secondary`. Steps: verifying the session, preparing the workspace, opening Triage (or opening the desktop app).
- Wait, finished: a title that says it is ready (or that Kairo opened on the desktop), the white button `.pbtn.lg.white` (text `color.on-field`, min width 220px; go to Triage, or open Kairo) and the fallback below in a white `.a-note` with an underlined link to continue in the browser.
- Reasoning (app assistant): compact trigger in mono 11.5px (indicator, label and an 11px chevron that rotates 90° when open) and a list of steps indented 5px, with a `border.default` line on the left, 12px padding and a 7px gap: 5px dot, 12px label in `text.secondary` and mono 10.5px detail in `text.tertiary` with ellipsis. Labels: "Thinking…", "Writing…", "Reasoned · N steps" with a `color.ok` check. The state belongs to the whole process, not to each step. Dots in `accent.default` while thinking and `color.ok` once writing starts. Open while running, closed when done; the agent can open it again.

## States

- **default**: As described in Variants.
- **hover**: Not applicable.
- **active**: One active step at a time.
- **disabled**: Not applicable.
- **loading**: The active step is a skeleton; no spinner and no looping animation.
- **error**: Not applicable.

## Accessibility

- The wait title and subtitle are an `aria-live="polite"` region; the list is an `<ol>`.
- Step states are written in text; dots and checks are decorative.

## Domain value

Session handoff to the app; AI reasoning steps (reading the thread, checking similar tickets, writing in the company tone, and others per answer type).

## Platforms

- **web**: Triage app in the browser and the public web.
- **desktop**: Triage desktop app, same component.
- **mobile**: Public web: designed. App: not designed.
