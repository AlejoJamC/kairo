# settings

## Purpose

Workspace configuration.

## Variants

- Shell: sidebar · sub-navigation (`layout.settings-nav`, nav-item `.snav` entries) · page view `.page.narrow` with page-header · status-bar.
- Sub-navigation: Workspace, Team, Integrations, Triage Engine, SLA by priority, Security, Billing, API & Webhooks. Knowledge base articles live in the Knowledge view (see knowledge).
- Sections, each opened by its page-header:
  - Every card is a `.setcard` on `surface.sidebar`, no border.
  - Workspace (title only): card with the 56px workspace avatar and the name field; grid with URL (mono field) and timezone (select field); settings-row for the default workspace language; page-header form footer.
  - Team (title, description "[Seats used and plan — pending reference]", Invite): seats bar and member-row list in a card. Roles: owner, administrator, supervisor, agent.
  - Integrations (title, description of what it is for): integration-card grid, then "Support channels" with a settings-row ("Email inboxes" → "Manage").
  - Triage Engine: page-header title and the pending empty-state "[Triage settings — pending reference]". There is no confidence threshold, no levels and no categories to set: autonomy is earned per company and ticket type with measured precision and nobody assigns it by hand.
  - SLA by priority (title, description): three sla-policy-card entries (P1, P2, P3) and a form footer with Save changes.
  - Security (title only): card with settings-row entries Password (Set password) and Two-factor authentication (coming soon).
  - Billing and API & Webhooks: page-header title and the pending empty-state.
  - Workspace description (what the company does; the AI needs it to classify): only the owner and administrators can change it.

## States

- **default**: Workspace section.
- **hover**: Not applicable.
- **active**: Not applicable.
- **disabled**: Not applicable.
- **loading**: Section content is replaced by skeleton cards of three rows; the sub-navigation stays available.
- **error**: SLA order validation message.

## Accessibility

- Every input has a label; switches carry the row name. One `<h1>` per section: the page-header title.

## Domain value

Sets up the Acme workspace: its description, team, channels and SLAs.

## Platforms

- **web**: Triage app in the browser. Below 980px the sub-navigation is a row of pills with horizontal scroll above the content, the current one first; below 720px its entries are 44px. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
