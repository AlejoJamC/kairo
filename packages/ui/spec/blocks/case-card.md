# case-card

## Purpose

A resolved case or an article, in the Similar and Articles tabs, to read it and use it in the reply.

## Variants

- Card (`.case`) on `surface.sunken`, `radius.card`, padding 12px 14px 13px, 7px gap: mono 11.5px header with the ID and, on the right, the datum of the variant · title 13.5px/600 and one sentence in 12.5/1.5 `text.secondary` · two 28px actions.
- Case (Similar): similarity with confidence-ring · how it was closed · "See resolution" and "Use in reply". Resolved cases only; the open ones about the same issue go in client-panel.
- Article (Articles): "published" in `color.ok-ink` · tags · "Read" and "Use in reply".
- Draft article: "draft" in `notes.label`, only with "Read". It has no "Use in reply": Kairo answers only with what is published.
- Case detail (replaces the list): "All cases" · ID and similarity · who resolved it and in how long · "How it was solved" in steps · "Reply that was sent" · "Use in reply".
- Article detail: "All articles" · title and tags · content with the key fragment on `accent.soft` · "Use in reply" (when published) · "Open in Knowledge".
- Not source-list: that links to a source; here the content is read and used.
- Open decision SP-E: open and resolved cases together or apart.
- Open decision SP-I: show drafts in Articles.
- Icon, back (All cases, All articles): `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>`

## States

- **default**: As described in Variants.
- **hover**: Only the buttons, not the card.
- **active**: "Use in reply" fills composer, moves focus there and reads "Added" in `color.ok-ink` for 2s.
- **disabled**: On a resolved ticket there is no "Use in reply".
- **loading**: Three `.shim` bars. Empty: "This is the first case of its kind" / "Once you solve it, Kairo will remember it for the next one."; "No article covers this topic" / "If this answer will come up again, save it to Knowledge."
- **error**: "Similar cases could not be searched" / "Knowledge could not be read", with Retry.

## Accessibility

- `<article>` with an `<h3>`. The similarity carries an accessible name.

## Domain value

The agent reuses how a duplicate charge at Acme was solved before.

## Platforms

- **web**: Triage app in the browser. Below 720px, 15px title and 44px buttons. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
