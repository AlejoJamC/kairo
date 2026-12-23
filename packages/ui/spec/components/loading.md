# loading

## Purpose

Shows that something is in progress. Loading in Kairo is one thing: the gray skeleton with the system shimmer. Never a spinner, a pulsing dot, a blinking caret or the word "Loading…".

## Variants

- Skeleton (`.shim`, 1.4s shimmer): 10–12px bars with `radius.xs`, as wide as the text they replace (45–96%), in the exact place where the content will appear. `.shim.round` for a dot or an avatar.
- Skeleton exit: when the data arrives, the skeleton fades out in 250ms and the content fades in in 350ms (`.sk-over` over `.sk-row`), once.
- AI text: appears word by word (`.gw`, one every 40ms, 260ms each). It is the only sign that the AI is writing.
- Live state (`.live`): a fixed 6px dot in `accent.default` (in the status bar, `color.ok`) next to the text that says what is happening ("Classifying…", "support@acme.com"). It never names internal pipeline levels or models. It does not pulse.
- Waiting button: keeps its label and size, stays at opacity .6 with `aria-busy="true"`; the piece that is loading shows its skeleton.
- Web: the similar cases of the landing come out of their skeleton, one every 220ms, when they enter the viewport.

## States

- **default**: As described in Variants. The skeleton shimmer is the only continuous animation of the system, and it only lasts as long as the load.
- **hover**: Not applicable.
- **active**: Not applicable.
- **disabled**: Not applicable.
- **loading**: This component is the loading state. With `prefers-reduced-motion: reduce` the skeleton stays still and gray.
- **error**: Not applicable.

## Accessibility

- The loading region carries `aria-busy="true"`; the skeleton is decorative (`aria-hidden`).
- For long waits, the state is said in text in an `aria-live="polite"` region.

## Domain value

Classification in progress, live queue, AI thinking and writing, scan in progress.

## Platforms

- **web**: Triage app in the browser and the public web. Below 720px it is the same.
- **desktop**: Triage desktop app, same component.
- **mobile**: Public web: designed. App: not designed.
