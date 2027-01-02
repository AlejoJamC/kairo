# kpi-strip

## Purpose

Row of key figures.

## Variants

- App (`.kpis`): three to six blocks on `surface.sidebar`, no border, `radius.dialog`, 8px gap: figure 24px/600 tabular and, below, its name in 12.5px `text.secondary`. No icons, trend arrows or color. On Clients: clients · open tickets · out of SLA · drafts to confirm; there is no MRR or CSAT in the data model.
- Second line (`dd.nt`, optional): 12px `text.tertiary`, for what the figure needs to be understood ("2 expired"). If one block carries it, all do.
- How many: four fill the strip (`.kpis`). With three, five or six, `.kpis.fit` spreads them in columns of at least 140px.
- A chart never goes inside a block: it goes in bar-chart.
- In English, decimal point and comma for thousands; in Spanish, decimal comma and point for thousands.
- Web (wizard step 2, Detect only) `.wz-stats`: three blocks in a grid with an 8px gap, each on `surface.sidebar` with `radius.card` and padding 20×24, no border or shadow: label in 15px `text.secondary` (emails read, tickets created, urgent) and figure `.wz-kpi` in sans 56px/600, line height 1, tracking −0.04em, tabular figures. The urgent figure uses `color.bad-ink`. During the scan the figures rise with the progress.

## States

- **default**: As described in Variants.
- **hover**: Not applicable.
- **active**: Not applicable.
- **disabled**: Not applicable.
- **loading**: App: `.shim` in the values. Web: the figures count up with the scan.
- **error**: App: —. Web: not applicable.

## Accessibility

- A description list (`<dl>`): each figure has its label in text; color is never the only cue.

## Domain value

Key counts of a page or of the first scan.

## Platforms

- **web**: Triage app and Kelan in the browser, and the public web wizard. App below 720px: two columns. Web below 720px: figures at 36px and padding 16px.
- **desktop**: Triage desktop app, same component.
- **mobile**: Public web: designed. App: not designed.
