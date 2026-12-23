# ask-box

## Purpose

Input to ask the AI, fixed at the bottom of the assistant panel.

## Variants

- Box (`.ask-in`: `border.default`, `radius.block`, no shadow, padding 5px, 4px gap, aligned to the bottom), one row: `+` · field · send. No model selector and no hint in the footer. What is added from `+` goes above the field as attachment-chip.
  - `+` (`.ibtn`, 30×30, 16px plus): opens the Add menu.
  - Field: 13.5/1.5, no border, padding 5px 4px; starts at one line (30px) and grows with its text up to 180px, then scrolls. Placeholder: "Ask about [ID]" (the open ticket) or "Ask Kairo" without one.
  - Send (`.ibtn`, 30×30, 15px arrow).
- Height: the horizontal resizer on the top edge sets a fixed height between 30px and 366px; a double press returns to growing with the text. The height lasts while the box stays on screen and is not saved.
- Add menu (`.pop.amenu`, 12px from the left edge of the panel, opening upward over the box; 32px menu items with a 14px icon in `text.tertiary`): "Mention ticket or article" with kbd @ · "Commands" with kbd /, which opens slash-commands · "Attach file" · separator · "Model" with "[Model — pending reference]" in 11px `text.tertiary` and a chevron to its submenu. The interface never names models. While the menu is open, `+` carries `.ibtn.on`.
- Mention: typing @ adds context inside the text. The mention stays inline as the mention mark of rich-text ("@[ID]") and is not edited character by character. The menu that @ opens ("MENTION") lists articles and tickets with their ID and title.
- / as the first character opens slash-commands.
- Icon, ask: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>`

## States

- **default**: Empty: button on `surface.hover`, arrow in `text.tertiary`.
- **hover**: As button; the send button with text drops to brightness 0.93.
- **active**: With text or focus: the card takes an `accent.line` border and a 3px `accent.soft` halo. With text: send on `accent.default` with the arrow in `text.onAccent`, title "Ask · ↵".
- **disabled**: Empty input disables the button. No channel connected: the whole box at .6, "Connect a channel to ask".
- **loading**: Answering: the field stays editable with the placeholder "Write your next question…"; send becomes Stop in the same place (11px square in `text.secondary` on `surface.hover`, title "Stop · esc"). Stop completes the answer in progress.
- **error**: Bad callout above the box: "Kairo could not answer. Your question is still here." The text is kept.

## Accessibility

- Field with the label "Question for Kairo"; with a mention inside it is `role="textbox"` with `aria-multiline="true"`, and the mention is `contenteditable="false"`. ↵ sends, ⇧↵ adds a line, esc stops the answer.
- `+` carries `aria-label` "Add context, commands or model", `aria-haspopup="menu"` and `aria-expanded`; the Add menu is `role="menu"` with `aria-label` "Add" and `menuitem` rows.
- Send and Stop carry `aria-label` ("Ask", "Stop").
- The height handle is a focusable `role="separator"` with `aria-valuenow`, `aria-valuemin` and `aria-valuemax`; up and down arrows change the height by 16px, shift by 64px; home and end jump to 30px and 366px.
- ⌘J opens the Assistant tab and puts focus in the textarea, with or without a ticket open.

## Domain value

Questions are scoped to the active ticket.

## Platforms

- **web**: Triage app in the browser. Below 720px it is 44px high, with a 28px radius and 16px text. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
