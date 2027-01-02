# sidebar

## Purpose

First column of the app shell: where the person is and how much each view holds.

## Variants

- Rail (`.rail`) on `app.frame` (blue in Kairo, ink in Kelan), text and icons in `text.onAccent`. Top to bottom:
  1. Header (`.rail-h`): 24px kairo-mark in a 38px white circle · "Kairo" (expanded only) · bell · expand or collapse.
  2. Search (`.srch`): magnifier only when collapsed; expanded, a pill with a white border at 50%, "Search" and ⌘K. Opens command-palette.
  3. Work views: Triage · Awaiting reply · Resolved · Escalated · AI classification · Knowledge.
  4. Divider (`.rail-div`, white at 40%).
  5. Management: Clients · Settings.
  6. Foot: language (ES / EN) and account (avatar with its presence dot; opens account-menu).
- Every destination is a nav-item. The name in the sidebar is the title of the view.
- Collapsed (`layout.sidebar-collapsed`, 60px): the initial mode. 44×44 destinations (36px for the secondary ones) with the count under the icon.
- Expanded (`.rail.wide`, `layout.sidebar`, 232px): 36px rows with the name and the count on the right. ⌃⌘S switches between both and the choice is remembered.
- macOS (`.rail.desk`): a 44px window row at the top for the system controls (see window-chrome). Collapsed it is 80px wide, so the controls stay inside the blue.
- Bell: unread total (`.bell-count`) in `field.yellow` with `color.on-field` text; red is kept for overdue SLAs. With an unread mention, also an "@" in a white circle (`.bell-at`). Opens the 380px activity popover (notification-row) to the right of the bar. The same total goes to dock-badge.
- Reduced, while the sidebar is switched off or the dashboard is in maintenance: header (mark, "Kairo" when expanded, expand or collapse) and, at the foot, the account button. No bell, search, destinations or language. It opens expanded and does not change the saved mode. Its account menu offers only Sign out.
- By modules, for an app with more pages than work views. Each module is a nav-item and its sections (`.rsec`) go below it in `.rsecs`: 13px in `app.frameText`, 32px tall, `radius.card`, 41px left padding.
  - Expanded: one module open at a time. The white plate goes on the current section, not on the module.
  - Collapsed: the plate goes on the module of the current page. A click on a module opens its sections in a 216px popover to the right.
  - A module can carry an alert count (`.n.alert`, see badge): things to attend to, not how many there are.
  - The app tag (`.tag.app`, see badge) goes next to the name. It takes that place, so the collapse button moves to the foot, above the language.
  - The account shows the name and, below, the role in 11.5px `app.frameText`, with the up-down arrows on the right.
  - Modules of Kelan: Users (clients icon) · System status (activity) · Data (database) · Model evaluation (flask).
- Theme per app: only values change, through the `app` tokens. `app.frame`, `app.frameText` (secondary text), `app.frameHover` and `app.frameInset` (a segmented inside the bar). The symbol circle, the plate of the current view and the yellow of the counts are the same in both apps.
- Icon, activity: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l3-8 4 16 3-8h4"/></svg>`
- Icon, database: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c4.4 0 8 1.3 8 3s-3.6 3-8 3-8-1.3-8-3 3.6-3 8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/></svg>`
- Icon, flask: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6M10 3v6l-5.5 9.2A1.9 1.9 0 006.1 21h11.8a1.9 1.9 0 001.6-2.8L14 9V3M7.5 15h9"/></svg>`
- Icon, up-down: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 15l5 5 5-5M7 9l5-5 5 5"/></svg>`
- Open decision SB-A: which mode the bar opens in (today, collapsed and remembered).
- Open decision SB-B: blue or gray (today, `field.blue`).
- Open decision SB-C: how a mention is shown (today, an @ next to the total).
- Open decision SB-D: color of the unread total (today, yellow).
- Open decision SB-E: where Knowledge goes (today, with the work views).
- Open decision SB-F: whether Resolved carries a count (today, no).
- Language: the ES / EN button opens a 180px popover with Español and English. A click never switches the language without showing the options.

## States

- **default**: As described in Variants.
- **hover**: `app.frameHover`. A section also takes `text.onAccent`.
- **active**: The current view on a white plate with `accent.default` content. Bell, account and a collapsed module with their popover open: `app.frameHover`.
- **disabled**: Not applicable: every view can be opened.
- **loading**: Counts are hidden until there is data; the account shows a `.shim` bar.
- **error**: A count that could not be computed shows —. The bell shows "!" and its popover says "They could not be loaded" with Retry. Offline, the presence dot turns `color.p3`.

## Accessibility

- `<nav aria-label="Sidebar">`. Each destination carries its name and count in `aria-label` ("Triage, 9 tickets") and a tooltip when collapsed.
- Focus ring in `text.onAccent`: white is 5.2:1 on the blue frame and 19.9:1 on the ink one. `app.frameText` on ink is 12.1:1.
- A module carries `aria-expanded`; collapsed, also `aria-haspopup="menu"`. The current section carries `aria-current="page"`.
- Bell: "Notifications, 3 unread, 1 mention".

## Domain value

The agent of Acme Support reaches every queue, the knowledge, the clients and the settings from one column. An administrator of Kairo reaches the users, the system status, the data and the model evaluation in Kelan from the same piece.

## Platforms

- **web**: Triage app and Kelan in the browser. From 980 to 1239px always collapsed. Below 720px it is replaced by mobile-bar. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app. macOS uses the desktop variant; Windows and Linux, with the native frame, use the web layout.
- **mobile**: Not designed.
