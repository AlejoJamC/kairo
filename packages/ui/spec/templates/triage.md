# triage

## Purpose

Triage, the main view where the operator works the queue all day.

## Variants

- Shell: sidebar on `field.blue` · three `surface.panel` panes with `radius.frame`, 8px apart on the gray floor (`surface.sidebar`): queue (`layout.queue`, 356px), ticket (flexible, reading width `layout.reading`) and Superpowers (`layout.context`, 344px, 320 to 520px with resizer) · status-bar at the foot. command-palette (⌘K in All, ⌘/ in Commands) and toast sit above everything.
- The character is the assistant avatar and appears in no selection, inbox clear, first entry and the wide next-step: never in rows, tables or errors.
- Titles: ticket 24px, queue 20px, inbox clear 36px, first entry 56px.
- Color, character and web titles enter the app only in the sidebar, next-step, inbox clear and first entry. No petals and no floating cards.
- Layers, one scale; no piece sets its own z-index: panes `z.panel` 0 · composer and bottom bar `z.sticky` 10 · drawers `z.drawer` 30 (scrim 29; below 720px, sheet 32 and scrim 31) · menus `z.menu` 40 · palette `z.palette` 50 · toast `z.toast` 60 · tooltip `z.tip` 80. Menus close when the palette opens.
- Queue pane, top to bottom: queue-header · queue-notice · ticket-row list · loading skeleton or empty-state. related-drawer opens over it.
- Hidden ticket list (⌘⇧F, or the button at the end of queue-header): the list does not resize; it is shown or hidden whole, and its `layout.queue` width goes to the ticket. In ticket-bar the view name becomes the button that shows it again; J and K keep working.
- Hidden Superpowers (⌘⇧J): ticket-bar shows the Superpowers button.
- Sidebar: collapsed by default; ⌃⌘S expands it and the choice is remembered.
- Ticket pane, top to bottom: ai-proposal (AI classification › To review only) · ticket-bar · reading column with ticket-heading, evidence-panel and thread-message entries · composer, with suggested-reply-notice when it applies, or read-only-bar for a ticket in a final status.
- Superpowers: tabs Client · Assistant · Notes · Escalate · Similar · Articles, with client-panel, assistant-turn plus ask-box, note-card list, escalate-panel and escalation-status, and case-card.
- Views, all with the same shell (queue-header defines title, count, filters and empty text of each):
  - Triage: priority filters, Classify, queue-notice; full composer.
  - Awaiting reply: ticket-row line 3 with the last reply and Follow up; composer opens with a follow-up text and only Escalate.
  - Resolved: read-only tickets: ticket-bar "Read only" chip, read-only ticket-heading, evidence-panel without row actions, read-only-bar, escalate-panel without form.
  - Escalated: escalated tickets; ticket-bar shows the escalated pill.
  - AI classification: segmented To review / Approved by AI; ai-proposal above ticket-bar in To review.
- No selection: the ticket pane shows the no-selection empty-state and each Superpowers tab its own line; Assistant stays active. Inbox clear: the empty queue and moment in the ticket pane. First entry: moment and getting-started.
- Popovers of this screen: status-chip menu, priority menu of ticket-heading, reclassify-popover, mention-menu, split send menu of button, quick reply, conversation-list, notification-row activity and account-menu (see popover).

## States

- **default**: A ticket selected in the Triage view.
- **hover**: Not applicable.
- **active**: Not applicable.
- **disabled**: Resolved tickets are read only.
- **loading**: Classifying: skeleton rows at the end of the queue, with "Classifying…".
- **error**: Inbox disconnected: queue-notice says so with Reconnect, the queue keeps what it had, and the status bar dot turns `color.bad`.

## Accessibility

- Keyboard first: always visible are only the keys used on almost every ticket (A, R, E and N inside their buttons, Send, J/K, ⌘K and ⌘/); the full list, including ⌃⌘S, ⌘⇧F, ⌘⇧J, ⌘1 to ⌘6 and the priority filters P 0 to P 3, is in command-palette (Commands scope) and app-menu. Panes are labeled landmarks.

## Domain value

Prioritized queue with AI classification, evidence and a human decision on every action, for the support inbox support@acme.com.

## Platforms

- **web**: Triage app in the browser. From 1240px, the full shell. From 980 to 1239px, 320px queue and Superpowers as a drawer, with ticket-brief collapsed inside the ticket. From 720 to 979px the queue is a drawer too. Below 720px, one view at a time: mobile-bar replaces the sidebar and the status bar, Superpowers is a sheet, controls are 44px and keys are not shown. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same layout. macOS adds window-chrome (the controls in the 44px window row of the sidebar, and drag areas), the sidebar desktop variant, app-menu, system-notification and dock-badge; Windows and Linux use the native frame.
- **mobile**: Not designed.
