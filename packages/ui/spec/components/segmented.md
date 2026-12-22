# segmented

## Purpose

Pill control that switches between mutually exclusive modes in place, and filters a list without leaving the view.

## Variants

- Segmented (`.segc` + `.seg`): pill `surface.hover` track with 2px padding; 26px segments (`size.seg`), padding 0 11px, 12px/500. The same shape in the app and on the web; the active one only changes its background (`surface.panel`) and text, with no shadow or ring.
- Note mode (`.seg.note.on`): `notes.background`, `notes.label`.
- Large (`.segc.lg`): 34px segments (`size.seg-lg`).
- Web pill (`.segc.fseg`): pill track and segments; 13px for ES / EN. `.segc.fseg.lg` (40px pill segments, 15px, padding 0×18) for the legal tabs and the billing period on Pricing. In `.fseg` the active segment has no shadow: only its background (`surface.panel`) and text (`text.primary`) change. Source: web v0.5.3.
- With count, to filter a list without leaving the view: optional glyph → label → `.cnt` count of 10.5px. It replaces the view tabs `.vt`.
- Priority filters, inside queue-header: All · P1 · P2 · P3. All has no glyph; P1, P2 and P3 carry their 12px priority-glyph before the label. The count is the number of open tickets with that priority; All shows the total open. By keyboard: P and then 0 (All), 1, 2 or 3; each filter carries `aria-keyshortcuts` ("P 1").
- Where it is used:
  - Triage app: Reply / Internal note in composer; Light / Dark in account-menu; All / Mentions in the activity list; priority filters and To review / Approved by the AI in queue-header; the tabs of Clients and Knowledge; the tone of draft-card; scope All ⌘K / Commands ⌘/ in command-palette (`role="tablist"`, with the key inside each segment).
  - Public web: ES / EN in the footer and the access header; Privacy / Terms on the legal pages and Annual / Monthly on Pricing (`.segc.fseg.lg`); Priority / Recent in the sample queue inside product-frame on the landing page.
- Not used in the onboarding wizard: the wizard asks nothing that is chosen between modes. Step 1 is a single action, Connect Gmail, and what can be adjusted goes in permission-list, collapsed, below that action.

## States

- **default**: Inactive segments in `text.tertiary`.
- **hover**: `text.primary`.
- **active**: `surface.panel` and `text.primary`, no shadow or ring.
- **disabled**: Disabled segment: opacity 0.6, no hover, `aria-disabled="true"`. A priority filter with a count of 0 is not disabled: it can be chosen and shows the empty list.
- **loading**: The count shows — until there is data.
- **error**: If the count could not be computed, —; the filter still works.

## Accessibility

- Use `role="tablist"`/`tab` for composer mode; `role="group"` with `aria-pressed` for language, theme and billing period; links with `aria-current` for legal tabs.
- Priority filters: `role="tablist"` with `aria-label="Priority"`; each one is `role="tab"` with `aria-selected`. The glyph is decorative (`aria-hidden`); the label and count give the name ("P1, 3 tickets").
- Tertiary text stays at 4.5:1 or more on `surface.hover` and on `accent.soft`, so labels and metadata keep AA contrast on hover, inside the segmented track and on selected rows.

## Domain value

Reply / Internal note in the composer; Light / Dark; All / Mentions; ES / EN language; Annual / Monthly billing; priority filters of the Triage queue.

## Platforms

- **web**: Triage app in the browser and the public web. In the app, below 720px the segments are 36px and scroll horizontally when they do not fit. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Public web: designed, below 720px. App: Not designed.
