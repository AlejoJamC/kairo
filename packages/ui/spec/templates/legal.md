# legal

## Purpose

Privacy and Terms pages.

## Variants

- Header (section on `surface.sidebar`, 96 top / 64 bottom): tabs Privacy / Terms (`.segc.fseg.lg` with 15px, 40px links, `aria-current="page"`) · d2 · last update and version, both as markers ("[date]", "[X.Y]"), in sans 17px `text.secondary`.
- Body `.lgrid`: 240px + article, 64px gap. Table of contents on the left, sticky at 96px: "On this page" in 15px/600 and `.toc` pill links of 15px, 40px tall (padding 0 14px); `.on` on the visible section, on `surface.hover`.
- Article `.legal` (max 720px, 48px between sections): h2 24px (tracking −0.02em, 12px below) and body 17/1.6 in full ink (`text.primary`).
- Summary: on Privacy, the first section is `.card.lsum` (on `surface.sidebar`, no border or shadow, `radius.card`, padding 32px) with a 24px h2, four points at 17px with `color.ok` checks (12px gap) and, in 15px `text.secondary`, a line that says the summary does not replace the full text. On Terms, the same card as a one-line notice (padding 24×28, 17px): using Kairo means accepting the terms.
- Subprocessors table: pricing-table legal variant.
- Pending text: `.ph` in sans, same size as the body (17px), `text.tertiary`, in brackets. Legal text is never invented.

## States

- **default**: As described in Variants.
- **hover**: Not applicable.
- **active**: Current tab and current section in the table of contents.
- **disabled**: Not applicable.
- **loading**: Not applicable.
- **error**: Not applicable.

## Accessibility

- One `<h1>`; tabs as links with `aria-current`; the table of contents is a `<nav>`.

## Domain value

States how Kairo handles data and the terms of use. Kairo reads the mailbox to classify tickets and sends the team's replies from it; it never deletes or modifies emails.

## Platforms

- **web**: Public web (no session).
- **desktop**: Not part of the desktop app design.
- **mobile**: Designed. Below 980px the table of contents goes on top, not sticky, and the article takes one column.
