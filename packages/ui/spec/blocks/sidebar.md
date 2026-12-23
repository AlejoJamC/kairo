# sidebar

## Purpose

First column of the dashboard shell: where the agent is and how much each view holds.

## Variants

- Rail (`.rail`) on `field.blue`, text and icons in `text.onAccent`. Top to bottom:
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
- Open decision SB-A: which mode the bar opens in (today, collapsed and remembered).
- Open decision SB-B: blue or gray (today, `field.blue`).
- Open decision SB-C: how a mention is shown (today, an @ next to the total).
- Open decision SB-D: color of the unread total (today, yellow).
- Open decision SB-E: where Knowledge goes (today, with the work views).
- Open decision SB-F: whether Resolved carries a count (today, no).
- Language: the ES / EN button opens a 180px popover with Español and English. A click never switches the language without showing the options.

## States

- **default**: As described in Variants.
- **hover**: White at 16%.
- **active**: The current view on a white plate with `accent.default` content. Bell and account with their popover open: white at 16%.
- **disabled**: Not applicable: every view can be opened.
- **loading**: Counts are hidden until there is data; the account shows a `.shim` bar.
- **error**: A count that could not be computed shows —. The bell shows "!" and its popover says "They could not be loaded" with Retry. Offline, the presence dot turns `color.p3`.

## Accessibility

- `<nav aria-label="Sidebar">`. Each destination carries its name and count in `aria-label` ("Triage, 9 tickets") and a tooltip when collapsed.
- Focus ring in `text.onAccent`: white on `field.blue` is 5.2:1.
- Bell: "Notifications, 3 unread, 1 mention".

## Domain value

The agent of Acme Support reaches every queue, the knowledge, the clients and the settings from one column.

## Platforms

- **web**: Triage app in the browser. From 980 to 1239px always collapsed. Below 720px it is replaced by mobile-bar. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app. macOS uses the desktop variant; Windows and Linux, with the native frame, use the web layout.
- **mobile**: Not designed.
