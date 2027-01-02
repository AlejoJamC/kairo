# nav-item

## Purpose

Navigation entry of the sidebar, of a module inside it and of the Settings sub-navigation.

## Variants

- Sidebar (`.rnav`, on `app.frame`): 16px icon and mono count. Collapsed, 44×44 with the 10px count below; `.rnav.sm`, 36px, for the secondary entries. Inside `.rail.wide`, a 36px row with the name in 13.5px/500 and the count on the right.
- Section of a module (`.rsec`, on `app.frame`, only in the sidebar by modules): 32px, 13px in `app.frameText`, no icon, 41px left padding so it sits under the module name.
- Settings (`.snav`): 32px, padding 0 10px, 13px in `text.secondary`.
- Count: tickets in the view. Resolved, Knowledge, Clients and Settings carry no count. A module does not count, it alerts: `.n.alert` in `field.yellow`, on the right of the row or on the corner of the icon when collapsed. With nothing to attend to, it is not shown.

## States

- **default**: As described in Variants.
- **hover**: `.rnav` and `.rsec`: `app.frameHover`; `.rsec` also takes `text.onAccent`. `.snav`: `surface.hover` and `text.primary`.
- **active**: `.rnav.on` and `.rsec[aria-current]`: white plate with `accent.default`. `.snav.on`: `surface.hover`, `text.primary` 500.
- **disabled**: Not applicable.
- **loading**: No count until there is data. A view without tickets shows none either.
- **error**: — in place of the count.

## Accessibility

- `<button>` or `<a>` with `aria-current="page"` on the current view.
- The accessible name includes the count ("Triage, 9 tickets") or the alert ("System status, 5 errors in 24 hours"). A module carries `aria-expanded`.

## Domain value

Sidebar order: Triage, Awaiting reply, Resolved, Escalated, AI classification, Knowledge, then Clients and Settings. Settings order: Workspace, Team, Integrations, Triage Engine, SLA by priority, Security, Billing, API & Webhooks. Knowledge is managed in its view, not in Settings. Triage Engine, Billing and API & Webhooks show the pending marker of empty-state.

## Platforms

- **web**: Triage app and Kelan in the browser. Below 980px the Settings sub-navigation becomes a row of pills with horizontal scroll, the current one first; below 720px its entries are 44px. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
