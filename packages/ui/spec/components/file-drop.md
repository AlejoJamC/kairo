# file-drop

## Purpose

Area to upload a file, by dragging it or by choosing it.

## Variants

- Area (`.fdrop`): 172px minimum height, 1.5px dashed `accent.line` border, `radius.dialog`. 24px upload icon in `accent.ink` · 15px/600 sentence · what is accepted, in 12.5px `text.tertiary`. The whole area is a `<label>` with the `<input type="file">` inside: a click opens the picker.
- Format: "[File format to be defined]". Once defined, the line says the format and the maximum size.
- Ready: the area is replaced by an attachment-chip with the name and what was read ("64 cases"). Removing it brings the area back.
- A file attached to a message does not go through here: the clip of composer adds it.
- Icon, upload: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4M7 9l5-5 5 5M4 16v3a2 2 0 002 2h12a2 2 0 002-2v-3"/></svg>`

## States

- **default**: "Drag the file here or choose it".
- **hover**: `accent.soft` fill.
- **active**: With the file over it (`.over`): also an `accent.default` border and "Drop it here".
- **disabled**: Opacity .6.
- **loading**: `.busy`: the file name, "uploading 62%" and the bar of progress-bar. It takes no other file.
- **error**: `.bad`: `color.bad` border, "Choose another file" and the reason in `color.bad-ink`.

## Accessibility

- It is reached with Tab and opened with Space or ↵; focus surrounds the area. Dragging is never the only way.
- The progress is `role="progressbar"`; the error is announced with `role="alert"`.

## Domain value

In Kelan, upload a dataset of emails with the right answer already labeled.

## Platforms

- **web**: Triage app and Kelan in the browser. Below 720px, "Choose a file", without dragging. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
