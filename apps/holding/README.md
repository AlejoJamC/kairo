# Holding page

Static page served on the main domain (`holakairo.com`) while the product is not open to the public, and during maintenance. It has no build step and no dependencies: `public/` is published as is.

| | |
|---|---|
| Vercel project | `kairo-holding-prod` |
| Domain | `holakairo.com`, `www.holakairo.com` (redirects to the apex) |

## Modes and language

The page has two modes, chosen with a query parameter:

- `?modo=obra` (default): coming-soon page.
- `?modo=mantenimiento`: maintenance page.

`?lang=en` or `?lang=es` sets the initial language; the visitor can switch it on the page.

## Local preview

```bash
bunx serve apps/holding/public
```
