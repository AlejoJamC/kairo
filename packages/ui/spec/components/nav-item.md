# nav-item

## Purpose

Navigation entry of the sidebar and of the Settings sub-navigation.

## Variants

- Sidebar (`.rnav`, on `field.blue`): 16px icon and mono count. Collapsed, 44×44 with the 10px count below; `.rnav.sm`, 36px, for the secondary entries. Inside `.rail.wide`, a 36px row with the name in 13.5px/500 and the count on the right.
- Settings (`.snav`): 32px, padding 0 10px, 13px in `text.secondary`.
- Count: tickets in the view. Resolved, Knowledge, Clients and Settings carry no count.

## States

- **default**: As described in Variants.
- **hover**: `.rnav`: white at 16%. `.snav`: `surface.hover` and `text.primary`.
- **active**: `.rnav.on`: white plate with `accent.default`. `.snav.on`: `surface.hover`, `text.primary` 500.
- **disabled**: Not applicable.
- **loading**: No count until there is data. A view without tickets shows none either.
- **error**: — in place of the count.

## Accessibility

- `<button>` or `<a>` with `aria-current="page"` on the current view.
- The accessible name includes the count ("Triage, 9 tickets").

## Domain value

Sidebar order: Triage, Awaiting customer, Resolved, Escalated, AI Classification, Knowledge, then Clients and Settings. Settings order: Workspace, Team, Integrations, Triage Engine, SLA by priority, Billing, Security, API & Webhooks. Knowledge is managed in its view, not in Settings. Triage Engine, Billing and API & Webhooks show the pending marker of empty-state.

## Platforms

- **web**: Triage app in the browser. Below 980px the Settings sub-navigation becomes a row of pills with horizontal scroll, the current one first; below 720px its entries are 44px. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
