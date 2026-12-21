# ask-box

## Purpose

Input to ask the AI, fixed at the bottom of the assistant panel.

## Variants

- Card (`radius.card`, `border.default`, `shadow.xs`, padding 5px, 4px gap, aligned to the bottom), one row: `+` · field · send. No context chips, no model selector and no hint in the footer.
  - `+` (`.ibtn`, 30×30, 16px plus): opens the Add menu.
  - Field: 13.5/1.5, no border, padding 5px 4px; starts at one line and grows with its text. Placeholder: "Ask about KAI-1247" (the open ticket).
  - Send (`.ibtn`, 30×30, 15px arrow).
- Height handle on the top edge of the card: a 14px bar with a 32×4 grip in `border.default` (`text.tertiary` on hover and focus), cursor `ns-resize`. Until it is used the textarea grows with its text up to 120px. Dragging up sets a fixed textarea height between 30px and 366px; a double press returns to growing with the text. The height lasts while the box stays on screen and is not saved. At 366px the footer of the box is as tall as the composer at its maximum (see composer), so both top borders are on the same line when both are fully open.
- Add menu (`.pop.amenu`, 12px from the left edge of the panel, opening upward over the box; 32px menu items with a 14px icon in `text.tertiary`): "Mention ticket or article" with kbd @ · "Commands" with kbd /, which opens slash-commands · "Attach file" · separator · "Model" with "[Modelo — pendiente de referencia]" in 11px `text.tertiary` and a chevron to its submenu. The interface never names models. While the menu is open, `+` carries `.ibtn.on`.
- Mention: typing @ adds context inside the text. The mention stays inline as the mention mark of rich-text ("@KAI-892") and is not edited character by character. The menu that @ opens in this box is not designed.
- / as the first character opens slash-commands.

## States

- **default**: Empty: button on `surface.hover`, arrow in `text.tertiary`.
- **hover**: As button; the send button with text drops to brightness 0.93.
- **active**: With text or focus: the card takes an `accent.line` border and a 3px `accent.soft` halo. With text: send on `accent.default` with the arrow in `text.onAccent`, title "Ask · ↵".
- **disabled**: Empty input disables the button.
- **loading**: Answering: the field stays editable with the placeholder "Type the next question…"; send becomes Stop in the same place (11px square in `text.secondary` on `surface.hover`, title "Stop · esc"). Stop completes the answer in progress.
- **error**: Question not sent: a 12px `color.bad-ink` line with a Retry link appears above the textarea; the text is kept.

## Accessibility

- Field with the label "Question for Kairo"; with a mention inside it is `role="textbox"` with `aria-multiline="true"`, and the mention is `contenteditable="false"`. ↵ sends, ⇧↵ adds a line, esc stops the answer.
- `+` carries `aria-label` "Add context, commands or model", `aria-haspopup="menu"` and `aria-expanded`; the Add menu is `role="menu"` with `aria-label` "Add" and `menuitem` rows.
- Send and Stop carry `aria-label` ("Ask", "Stop").
- The height handle is a focusable `role="separator"` with `aria-valuenow`, `aria-valuemin` and `aria-valuemax`; up and down arrows change the height by 16px, shift by 64px; home and end jump to 30px and 366px.
- ⌘J opens the Assistant tab and puts focus in the textarea, with or without a ticket open.

## Domain value

Questions are scoped to the active ticket.

## Platforms

- **web**: Triage app in the browser.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed. Below 980px the app panes stack to full width.
