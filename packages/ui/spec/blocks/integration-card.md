# integration-card

## Purpose

One integration in Settings › Integrations.

## Variants

- Card (`.setcard`: `surface.sidebar`, no border, padding 18px 20px, 14px gap): 40px tile (service initial on the provider color, placeholder until the official provider logo exists), name 600, connected dot (`color.ok`), BETA tag, description 12.5/1.4 in `text.tertiary`, and an action on the right.
- Grid `repeat(auto-fit, minmax(min(360px, 100%), 1fr))`, 12px gap, under the page-header "Integrations" and its description (connect the channels through which customers write to you). Below the grid, the "Support channels" section with a settings-row ("Email inboxes" → "Manage").
- Today the connected channel is email (Gmail) and WhatsApp is in development (coming soon, described as in development). The other states stay defined for when there are integrations in them.
- By integration state: Connected: ok dot; action "Configure" (ghost). Available: action "Connect" (secondary). Beta, not requested: BETA; action "Request access" (secondary). Beta, requested: BETA; action "Requested" (secondary, disabled). Coming soon: no button; "COMING SOON" in `.soon`; the description says when, if known.
- No card uses a primary button: the grid has no single main action.

## States

- **default**: As described in Variants.
- **hover**: Action hover.
- **active**: Connecting turns the card into Connected and a toast says "[Service] connected"; requesting turns it into Requested and the toast says "Access request sent".
- **disabled**: Coming soon: no action. Requested: disabled button (opacity 0.6).
- **loading**: Connecting: the button is disabled (opacity .6) with `aria-busy="true"`, keeping its size; no spinner.
- **error**: The connection failed: the description turns `color.bad-ink` with the reason ("It could not connect. Try again.") and the action goes back to "Connect".

## Accessibility

- Each card is an `article` with the service name as heading; the action names the service ("Connect [Service]").
- The tile is decorative (`aria-hidden`). The connected dot carries visually hidden text, "connected"; BETA and "COMING SOON" are text.

## Domain value

Kairo orders the channels through which customers write to a company: today email, WhatsApp in development, multichannel by design.

## Platforms

- **web**: Triage app in the browser. Below 720px, one column.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
