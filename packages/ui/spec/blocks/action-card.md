# action-card

## Purpose

Action that Kairo would prepare in another system for a person to review and confirm.

## Variants

- [Acción en un sistema externo — pendiente de referencia]. Kairo has no integration with any external system, so this piece has no defined content. It is not drawn with a provider, an amount or a sample policy.
- What already applies, because they are product principles: Kairo never executes anything on its own, the confirm button is always pressed by a person; the AI does not send email or resolve tickets on its own.
- When it exists, the action names what it does on its button and follows the general rules of button (disabled at .6 with `aria-busy` while confirming) and of the bad callout for errors.
- Open decision SP-H: whether Kairo can execute actions. Until then the piece stays as a marker.

## States

- **default**: [Not defined: no external integration].
- **hover**: Not applicable.
- **active**: Not applicable.
- **disabled**: Not applicable.
- **loading**: Not applicable.
- **error**: Not applicable.

## Accessibility

- Not defined.

## Domain value

Used in assistant-turn only when there is a real integration.

## Platforms

- **web**: Triage app in the browser.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
