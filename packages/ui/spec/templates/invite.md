# invite

## Purpose

Invitation to join a workspace.

## Variants

- Access shell (auth-card), 440px content column.
- Valid: inviter tile (48px box with a 28px avatar), title that says who invites and to which workspace, card with a `dl` on `surface.sidebar` (workspace, role chip, invited by), read-only email with a note, accept and create a password (primary) and accept with Google (secondary).
- Expired: neutral status-panel (clock icon box, expired title, email and workspace note, action that goes to sign in).
- Roles that an invitation can carry: Administrator, Supervisor, Agent (the owner is whoever created the workspace).

## States

- **default**: As described in Variants.
- **hover**: Not applicable.
- **active**: Not applicable.
- **disabled**: Not applicable.
- **loading**: Actions disabled at .6 with `aria-busy`.
- **error**: Expired or invalid link: the neutral status panel.

## Accessibility

- One `<h1>`; the role and workspace are text in a `<dl>`.

## Domain value

Join a team that already uses Kairo, each person with their own user instead of a shared mailbox password.

## Platforms

- **web**: Public web (no session).
- **desktop**: Not part of the desktop app design.
- **mobile**: Designed. Below 860px the access shell becomes one column with the panel as a 200px strip (150px mascot, no sentence).
