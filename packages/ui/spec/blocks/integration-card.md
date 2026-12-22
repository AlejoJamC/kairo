# integration-card

## Purpose

One integration in Settings › Integrations.

## Variants

- Card (`.setcard`: `surface.sidebar`, no border, padding 18px 20px, 14px gap): 40px tile (service initial on the provider color, placeholder until the official provider logo exists), name 600, connected dot (`color.ok`), BETA tag, description 12.5/1.4 in `text.tertiary`, and an action on the right.
- Grid `repeat(auto-fit, minmax(min(360px, 100%), 1fr))`, 12px gap, under the page-header "Integraciones" · "Conecte los canales por donde le escriben sus clientes." Below the grid, the "Support channels" section with a settings-row ("Email inboxes" → "Manage").
- Today the connected channel is email (Gmail) and WhatsApp is in development ("Próximamente", description "En desarrollo"). The other states stay defined for when there are integrations in them.
- By integration state: Connected: ok dot; action "Configure" (ghost). Available: action "Connect" (secondary). Beta, not requested: BETA; action "Request access" (secondary). Beta, requested: BETA; action "Requested" (secondary, disabled). Coming soon: no button; "PRÓXIMAMENTE" in `.soon`; the description says when, if known.
- No card uses a primary button: the grid has no single main action.

## States

- **default**: As described in Variants.
- **hover**: Action hover.
- **active**: Connecting turns the card into Connected and a toast says "[Service] connected"; requesting turns it into Requested and the toast says "Access request sent".
- **disabled**: Coming soon: no action. Requested: disabled button (opacity 0.6).
- **loading**: Connecting: the action is a disabled secondary button (opacity .6, `aria-busy`), no spinner; the status dot stays fixed in `color.warn`.
- **error**: Connection lost: the dot turns `color.bad`, the description is replaced by the error in `color.bad-ink`, and the action becomes Reconnect (secondary). "No se pudo conectar. Vuelva a intentarlo."

## Accessibility

- Each card is an `article` with the service name as heading; the action names the service ("Connect [Service]").
- The connected dot is decorative; the state is written.

## Domain value

Kairo orders the channels through which customers write to a company: today email, WhatsApp in development, multichannel by design.

## Platforms

- **web**: Triage app in the browser.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
