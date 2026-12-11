# ask-box

## Purpose

Input to ask the AI, fixed at the bottom of the assistant panel.

## Variants

- Card with 2-row textarea, model selector, "active ticket context" hint and a 30px button. Context chips (active ticket, customer, dashed @ Context) are optional; the assistant panel shows the active ticket and the customer. A chip without an action is a label.
- Height handle on the top edge of the card: a 14px bar with a 32×4 grip in `border.default` (`text.tertiary` on hover and focus), cursor `ns-resize`. Until it is used the textarea grows with its text up to 120px. Dragging up sets a fixed textarea height between 32px and 297px; a double press returns to growing with the text. The height lasts while the box stays on screen and is not saved. At 297px the footer of the box is as tall as the composer at its maximum (see composer), so both top borders are on the same line when both are fully open.
- Placeholder: "Ask or type / for commands". / as the first character opens slash-commands.
- Hint in the footer, mono 10.5px `text.tertiary`: "active ticket context" when empty, "⇧↵ new line" with text.

## States

- **default**: Empty: button on `surface.hover`, arrow in `text.tertiary`.
- **hover**: Context chips take `border.strong`; the send button with text drops to brightness 0.93.
- **active**: With text or focus: the card takes an `accent.line` border and a 3px `accent.soft` halo. With text: button on `accent.default`, white arrow.
- **disabled**: Empty input disables the button.
- **loading**: Answering: placeholder "Kairo is answering…" and Stop button (12px square on `surface.hover`); no new question can be sent.
- **error**: Question not sent: a 12px `color.bad-ink` line with a Retry link appears above the textarea; the text is kept.

## Accessibility

- Textarea with a label; ↵ sends, ⇧↵ adds a line.
- The height handle is a focusable `role="separator"` with `aria-valuenow`, `aria-valuemin` and `aria-valuemax`; up and down arrows change the height by 16px, shift by 64px; home and end jump to 32px and 297px.
- ⌘J opens the Assistant tab and puts focus in the textarea, with or without a ticket open.

## Domain value

Questions are scoped to the active ticket.

## Platforms

- **web**: Triage app in the browser.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed. Below 980px the app panes stack to full width.
