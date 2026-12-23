# prop-row

## Purpose

Key–value row for entity properties.

## Variants

- App (`.prop`): 84px key column, 34px min height, 13px, `border.default` bottom divider (last row without).
- Compact (`.prop.sm`): 32px, 12.5px; invite card and product frame.

## States

- **default**: Key in `text.tertiary`, up to two lines; numeric values and emails in mono; a count that opens something, as `.lnk`; plan and SLA level in a 20px chip; unknown values shown as —.
- **hover**: Only when the value is a link.
- **active**: Only when the value is a link.
- **disabled**: Not applicable.
- **loading**: The key is visible and the value is a `.shim` bar.
- **error**: The panel says it, not the row.

## Accessibility

- The group is a `<dl>`; the key, `<dt>`; the value, `<dd>`.

## Domain value

Client account: Identification, Phone, Plan ("No plan" when none, in `text.tertiary`), Contract SLA level, Authorized emails, Contacts, Tickets, Out of SLA. MRR, CSAT, NPS and "Since" do not exist in the data model. Invite: Workspace, Role, Expires.

## Platforms

- **web**: Triage app in the browser and the public web. Below 720px it is the same.
- **desktop**: Triage desktop app, same component.
- **mobile**: Public web: designed, below 720px. App: not designed.
