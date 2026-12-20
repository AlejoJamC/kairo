# permission-list

## Purpose

List of permissions or rules with a switch per row, on a block on `surface.sidebar` (`radius.card`, no border, no shadow). Source: web v0.5.3, Wizard.

## Variants

- Row (`.perm-row`): padding 12×20, no dividers. Name `.perm-name` 15px/500 in `text.primary` and description `.perm-desc` 13px in `text.secondary`; requirement state `.perm-req` in sans 13px `text.secondary` ("requerido" or "opcional"); switch.
- Required row: switch on and disabled; its label is "[permission], requerido".
- Optional row: switch with `aria-checked`, off by default. Drafting replies always starts off.
- Expanded: header "Permisos que pediremos" + the provider in sans 13px `text.secondary`, then every row, without lines. Used when the permissions are the main decision on the screen.
- Collapsed (disclosure): for choices with a sensible default that do not need a decision before the primary action. It always sits below the primary action and starts closed. Container `.perm` with `overflow: hidden`.
  - Summary `<button class="perm-sum">`: min height 56px, padding 0×20, 15px in `text.secondary`. In order: icon `.perm-ico` in `text.tertiary` · what it is `.perm-what` · on the right its state `.perm-state` in sans 13px `text.secondary` · 12px chevron pointing right that rotates 90° when open.
  - The summary reads as one sentence: "Qué le pediremos a Google · 2 permisos".
  - Open: `.perm-body` with the rows follows the summary, with no header and no lines.
- Collapsed, rules mode (wizard step 3): the same block. Settings icon; summary "Reglas iniciales · N de 3 activas", where N updates as switches change; rows have no requirement state and every switch can be changed.
- Wizard step 1 rows: "Leer el buzón" (to create tickets from your emails) and "Enviar correo desde él" (your team's replies leave from your Gmail, in the same thread); both required. Kairo does not modify or delete emails.
- Wizard step 3 rules: "Clasificar cada ticket nuevo" (on) · "Archivar spam por heurística" (on: a fixed rule applied before the AI, not the AI acting on its own; filtered mail keeps its reason) · "Redactar borradores" (off). There is no rule to prioritize paying customers: not every customer has a plan.

## States

- **default**: As described in Variants.
- **hover**: Summary: `surface.hover` and `text.primary`.
- **active**: Open (`aria-expanded="true"`): chevron rotated and rows visible.
- **disabled**: Required rows: switch on and disabled.
- **loading**: Not applicable. With `prefers-reduced-motion: reduce` the chevron turns without transition.
- **error**: Not applicable.

## Accessibility

- Summary is a `<button>` with `aria-expanded` and `aria-controls`.
- Each switch is `role="switch"` with `aria-checked` and the row name as its label.
- `text.secondary` on `surface.sidebar` meets 4.5:1.

## Domain value

What Kairo asks of the mailbox when connecting it, and the initial rules of the account.

## Platforms

- **web**: Public web (no session). Wizard.
- **desktop**: Not part of the desktop app design.
- **mobile**: Designed. Full width below 720px.
