# member-row

## Purpose

One person of the team in Settings › Team.

## Variants

- Row (`.setrow.member`): grid `minmax(0, 2fr) 1fr 1fr 28px`, 12px gap, padding 14px 18px, `border.default` divider between rows, inside a `.setcard.rows` on `surface.sidebar`, no border.
  1. Person: 34px avatar with a 10px presence dot (2px border in `surface.panel`; `color.ok` online, `color.warn` away) · name 500 with ellipsis · mono 11.5px email in `text.tertiary` with ellipsis.
  2. Role: static chip: Owner · Administrator · Supervisor · Agent. The four do all the daily work on a ticket; only the owner and administrators change the company description.
  3. State: neutral status-label: "active" (`color.ok`) or "away" (`color.warn`).
  4. Options: icon button with three dots. Opens a 200px popover with "Change role" (submenu with the roles an invitation can carry, Administrator · Supervisor · Agent, `.on` on the current one; the owner is whoever created the workspace) and, last and after a `border.default` divider, "Remove from workspace" in `color.bad-ink`.
- Above the list: the page-header of Team ("Team", "[Seats used and plan — pending reference]", "Invite") and the seats bar: 6px on `surface.hover`, `radius.pill`, `accent.default` fill proportional to the seats used (the bar of progress-bar, without legend).
- You: the name carries "(you)" in `text.tertiary`; no "Remove from workspace".
- Pending invitation: no presence dot; the state reads "invited" with a `border.strong` dot; options are "Resend invitation" and "Cancel invitation" (`color.bad-ink`).
- Compact, inside record-list in a 320 to 520px record: 28px avatar · name 500 and, below, one fact in 12px `text.tertiary` ("Joined Sep 12") · role chip on the right. No presence, state or options: here it is read, not managed.
- Icon, options: `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg>`

## States

- **default**: As described in Variants.
- **hover**: The row does not change; the icon button takes `surface.hover`.
- **active**: With the menu open, the icon button carries `.on`.
- **disabled**: [Who can change roles and remove people — pending reference].
- **loading**: Four rows with a 34px circle and two `.shim` bars (12px at 40%, 10px at 30%).
- **error**: If a role change fails, the chip returns to the previous role and a toast explains it. "Remove from workspace" asks for confirmation inside the menu ("Remove [Name]?" + "Remove" in `color.bad-ink`) before acting.

## Accessibility

- The list is a `role="table"` with visually hidden headers (Person, Role, State, Options).
- The presence dot is decorative; the state is text in the third column, and below 720px it moves to the avatar `title`.
- The icon button carries `aria-label` "Options for [Name]" and `aria-haspopup="menu"`.
- The seats bar is `role="progressbar"` with `aria-valuetext` "[N] of [N] seats".

## Domain value

The owner of Acme sees owner@acme.com active and agent@acme.com away, and invites invite@acme.com as a Supervisor or an Agent. Invitations can carry Administrator, Supervisor or Agent.

## Platforms

- **web**: Triage app and Kelan in the browser. Below 720px, grid `minmax(0, 1fr) auto 28px`: the state column is hidden. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
