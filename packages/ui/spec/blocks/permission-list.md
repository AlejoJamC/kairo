# permission-list

## Purpose

List of permissions or rules with a switch per row, on a block on `surface.sidebar` (`radius.card`, no border, no shadow). It says what Kairo will do with the connected account before the person accepts it.

## Variants

- Row (`.perm-row`): padding 12×20, no dividers. Name `.perm-name` 15px/500 in `text.primary` and description `.perm-desc` 13px in `text.secondary`; requirement state `.perm-req` in sans 13px `text.secondary` ("required" or "optional"); switch.
- Required row: switch on and disabled; its label is "[permission], required".
- Optional row: switch with `aria-checked`, off by default. Drafting replies always starts off.
- Expanded: a header that says which permissions will be asked for + the provider in sans 13px `text.secondary`, then every row, without lines. Used when the permissions are the main decision on the screen.
- Collapsed (disclosure): for choices with a sensible default that do not need a decision before the primary action. It always sits below the primary action and starts closed. Container `.perm` with `overflow: hidden`.
  - Summary `<button class="perm-sum">`: min height 56px, padding 0×20, 15px in `text.secondary`. In order: icon `.perm-ico` in `text.tertiary` · what it is `.perm-what` · on the right its state `.perm-state` in sans 13px `text.secondary` · 12px chevron pointing right that rotates 90° when open.
  - The summary reads as one sentence: what Kairo will ask Google for, and how many permissions.
  - Open: `.perm-body` with the rows follows the summary, with no header and no lines.
- Collapsed, rules mode (wizard step 3): the same block. Settings icon; summary "Initial rules · N of 3 on", where N updates as switches change; rows have no requirement state and every switch can be changed.
- Wizard step 1 rows: read the mailbox (to create tickets from its emails) and send email from it (the team's replies leave from their Gmail, in the same thread); both required. Kairo does not modify or delete emails.
- Wizard step 3 rules: classify each new ticket (on) · archive spam by heuristics (on: a fixed rule applied before the AI, not the AI acting on its own; filtered mail keeps its reason) · draft replies (off; turning it on, Google asks for that permission separately and the description says so). There is no rule to prioritize paying customers: not every customer has a plan.

## States

- **default**: As described in Variants.
- **hover**: Summary: `surface.hover` and `text.primary`.
- **active**: Open (`aria-expanded="true"`): chevron rotated and rows visible.
- **disabled**: Required rows: switch on and disabled. The summary is never disabled.
- **loading**: Not applicable. With `prefers-reduced-motion: reduce` the chevron turns without transition.
- **error**: If Google rejects the permission of an optional switch, the switch goes back to off and a bad callout below the card gives the reason.

## Accessibility

- Summary is a `<button>` with `aria-expanded` and `aria-controls`. ↵ and Space open and close it; focus stays on the button. Its focus ring is 2px inwards (`outline-offset: -2px`), so `overflow: hidden` does not cut it.
- The icon and the chevron are decorative; the state of the summary is text, not only color.
- Each switch is `role="switch"` with `aria-checked` and the row name as its label.
- `text.secondary` on `surface.sidebar` meets 4.5:1.

## Domain value

What Kairo asks of the mailbox when connecting it, and the initial rules of the account.

## Platforms

- **web**: Public web (no session). Wizard. Below 980px the summary state stays on one line and what it is gets cut first.
- **desktop**: Not part of the desktop app design.
- **mobile**: Designed. Full width below 720px.
