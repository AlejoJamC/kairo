# draft-card

## Purpose

AI-generated reply draft. The AI never sends.

## Variants

- Assistant (`.dcard`, `radius.card`, `border.default`): header on `surface.sunken` with the DRAFT AI badge and "Re: [subject]"; tone row between header and body (padding 8px 11px 0): "Tone" in 12px `text.tertiary` + 24px segmented as `radiogroup` "Draft tone": Friendly · Brief · Formal, starting on Friendly, and changing it rewrites the body at once; body 12.5/1.6, padding 10px 13px 12px, max 196px, scrolls; footer with Copy (secondary, 28px) and Insert into reply (primary sm).
- Web (landing, floating card on the lilac panel with `shadow.pop`): header with the DRAFT badge, the source ("from 5 similar cases + knowledge") and the confidence as data; body 12.5/1.55; footer on `surface.sunken` with Regenerate (ghost), Edit (secondary) and Send and resolve (primary).

## States

- **default**: Appears when the answer finishes, with a fade.
- **hover**: Button hovers.
- **active**: Inserted: the button becomes primary done (`color.ok-solid`) with a check and "Inserted". Changing the tone returns it to Insert into reply.
- **disabled**: On read-only tickets, Insert into reply is disabled (opacity 0.6) with the title "Ticket is read only".
- **loading**: Writing: the AI text appears word by word (each word a `.gw` entering in 260ms, one every 40ms) while the actions (`.gend`) stay at .6 and go to 1 in 200ms after the last word; they never appear or move. Before any text: header with DRAFT and a `.shim` bar in place of the subject; body of five 8px `.shim` bars (38%, 96%, 88%, 92%, 54%); no tone row and no actions; `aria-busy="true"`. Regenerating: the body is replaced by three skeleton bars, actions are disabled and Regenerate is disabled with `aria-busy`, no spinner.
- **error**: Draft failed: the body is replaced by a bad callout with Retry; Copy and Insert are hidden.

## Accessibility

- Body keeps line breaks; copy confirms with a toast.

## Domain value

Insert fills the composer in Reply mode; the agent edits and sends.

## Platforms

- **web**: Triage app in the browser and the public web.
- **desktop**: Triage desktop app, same component.
- **mobile**: Public web: designed, below 720px. App: not designed.
