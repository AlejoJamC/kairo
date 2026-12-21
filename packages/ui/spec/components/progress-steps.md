# progress-steps

## Purpose

Shows the steps of a process in progress: the session handoff of the public web and the reasoning steps of the assistant.

## Variants

- Wait (public web, AuthHandoff): on full-page `accent.default` (see auth-card, handoff): 220px mascot · title `.a-h1` + subtitle `.a-sub` in white, in an `aria-live="polite"` region · `<ol class="card acard">`: white card, no border or shadow, radius 24px, padding 12×20, rows min 52px at 15px, no dividers.
- Wait step state: done = `color.ok` check and "listo" in sans 13px `text.secondary`; active = 14px round skeleton dot (`.shim.round`); pending = 6px dot in `border.strong` with the text in `text.secondary`. Steps: "Verificando su sesión", "Preparando su espacio de trabajo", "Abriendo Triage" (or "Abriendo la app de escritorio").
- Wait, finished: title "Todo listo" (or "Kairo se abrió en su escritorio"), the white button `.pbtn.lg.white` (text `color.on-field`, min width 220px; "Ir a Triage" or "Abrir Kairo") and the fallback below in a white `.a-note` with an underlined link ("¿No avanza? Continúe en el navegador").
- Reasoning (app assistant): compact trigger in mono 11.5px (indicator, label, chevron) and an indented list of steps with a 5px dot, 12px label and mono detail. Dots in `accent.default` while thinking and `color.ok` once writing starts. Open while running, closed when done.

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
