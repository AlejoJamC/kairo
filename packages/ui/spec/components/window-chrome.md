# window-chrome

## Purpose

Window frame of the desktop app: the corner reserved for the system window controls and the areas that drag the window.

## Variants

- macOS (hidden-inset title bar): the app content reaches the top edge and macOS draws its three controls (close, minimize, full screen) on top. Kairo never paints or imitates them and has no tokens for their colors.
- Reserved corner: the controls slot (`.win-ctrl`, 52×20px, three 12px controls with 8px gaps) goes in a 44px row (`.win-row`) at the top of the sidebar, 14px from the left edge. Nothing interactive may fall inside it.
  - Sidebar collapsed: 80px wide, 20 more than on the web, so the controls stay whole inside the blue.
  - Sidebar expanded: the same row, the full width of the bar, above the brand.
  - Open decision SB-G: 80 or 60px wide on macOS.
- Drag areas (`.win-drag`): the top strip of every column, at the height of its first row: the 44px `.win-row` of sidebar, the title line of queue-header, ticket-bar, the tabs row of Superpowers, a 14px `.win-strip` above the page-header frame in page views (Clients, Knowledge, Settings), and the 44px `.auth-bar` of the auth-card desktop variant.
- Inside a drag area every control (`button`, `a`, `input`, `select`, `textarea`, tabs) is excluded from dragging and responds to clicks.
- Double click on a drag area does what the system is set to do (zoom or minimize).
- Full screen: the system hides the controls; the 44px row stays so the layout does not shift.
- Windows and Linux: the native system frame with its standard title bar; no reserved corner and no drag areas of its own: the app starts below the system bar.

## States

- **default**: Active window: the controls in their system colors.
- **hover**: Drawn by the system.
- **active**: Dragging from a drag area moves the window; content is not selected.
- **disabled**: Inactive window: the system greys out the controls; Kairo changes nothing in the content.
- **loading**: Not applicable.
- **error**: Not applicable.

## Accessibility

- Drag areas are not controls: no role and not in the tab order.
- The controls slot is `aria-hidden`; the controls belong to the system, which exposes them to screen readers.
- Minimize, zoom and close are also in app-menu › Window, with their system keys.

## Domain value

The Acme Support agent moves the Kairo window by grabbing the top of any column, as with any native app, without a separate title bar taking vertical space from the queue.

## Platforms

- **web**: Not applicable: the browser provides its own frame.
- **desktop**: macOS as described; Windows and Linux with the native frame.
- **mobile**: Not designed.
