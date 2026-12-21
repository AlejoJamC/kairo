# invite

## Purpose

Invitation to join a workspace. Source: web v0.5.3, Invite.

## Variants

- Access shell (auth-card), 440px content column.
- Valid: inviter tile (48px box with a 28px avatar), title "[Nombre] lo invitó a unirse a [Espacio]", card with a `dl` on `surface.sidebar` (workspace, role chip, invited by), read-only email with a note, "Aceptar y crear contraseña" (primary) and "Aceptar con Google" (secondary).
- Expired: neutral status-panel (clock icon box, "Esta invitación venció", email and workspace note, "Ir a iniciar sesión").
- Roles that an invitation can carry: Administrador, Supervisor, Agente (the owner is whoever created the workspace).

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
