# saved-replies

## Purpose

The popover that finds a saved reply, previews it and puts it in the composer.

## Variants

- Search on top, replies grouped by category, and a fixed preview with the variables replaced.

## States

- **default**: As described in Variants.
- **hover**: The reply is shown in the preview.
- **active**: Choosing a reply closes the popover.
- **disabled**: Not applicable.
- **loading**: A line of text instead of the list.
- **error**: A line of text with the message.

## Accessibility

The popover is named by the search label; each reply is a button.

## Domain value

An agent answers a common Acme question without writing it again.
