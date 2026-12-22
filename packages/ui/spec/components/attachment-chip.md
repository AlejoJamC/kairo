# attachment-chip

## Purpose

File or reference attached in composer and ask-box.

## Variants

- Chip (`.fchip`): 26px pill on `surface.sunken` with a `border.default` ring, max 320px: 11px icon · name with ellipsis · detail in mono 10.5px · remove.
- File: clip, name and size ("184 KB").
- Reference (ask-box only): article or ticket added with @, no size.

## States

- **default**: As described in Variants.
- **hover**: `surface.hover`. A click opens the preview.
- **active**: Not applicable.
- **disabled**: At .6 and without remove while sending.
- **loading**: Progress as a number: "uploading 62%". No spinner.
- **error**: `color.bad-soft` with the reason: "over 25 MB".

## Accessibility

- Remove carries `aria-label` "Remove [file]". The error is announced with `role="alert"`.

## Domain value

The agent attaches the corrected Acme invoice to the reply.

## Platforms

- **web**: Triage app in the browser.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
