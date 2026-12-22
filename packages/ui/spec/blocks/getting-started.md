# getting-started

## Purpose

"Getting started": the five tasks of the first week. Takes Superpowers on the first entry, until the first ticket is opened.

## Variants

- Panel (`.gs`): "Getting started" 20px/600 and progress ("2/5").
- Five tasks (`.todo`) with a 22px circle: Connect [email], "Done. Kairo reads, it does not send." · Let Kairo order the inbox, "9 tickets, 2 urgent." · Answer the first ticket, "With a draft you review." · Confirm 3 AI proposals, "This is how Kairo learns when it can stop asking." · Invite your team, "Notes, mentions and escalations."
- "Four keys are enough": J K · A · ⌘J · ⌘K.
- "Hide this guide" removes it for good. With the five done it goes away by itself.
- Not progress-steps, which moves on its own, nor stepper, which forces an order: here the person decides.

## States

- **default**: Pending: circle with a `border.strong` ring.
- **hover**: Task on `surface.hover`.
- **active**: The next task on `accent.soft` with an `accent.default` ring. Done: `color.ok-solid` circle with a check.
- **disabled**: Without permission, at .6, and it says who can do it.
- **loading**: A circle and two `.shim` bars.
- **error**: In the task itself: "The connection was lost." with Reconnect.

## Accessibility

- Ordered list; the current one carries `aria-current="step"`.

## Domain value

A new Acme workspace knows what to do next without a tour.

## Platforms

- **web**: Triage app in the browser. From 980 to 1239px it stays in the Superpowers drawer; below 720px it is a full-screen sheet without the keys. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
