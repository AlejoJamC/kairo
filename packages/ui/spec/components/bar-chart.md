# bar-chart

## Purpose

Bar chart that compares amounts between days, groups or versions. It is the only chart of the system.

## Variants

- One series (`.chart`): an amount per day or hour. Bars of 14px at most in `data.main`.
- Two series: now against before, or one version against another. `data.reference` on the left, `data.main` on the right, 2px apart.
- Stacked (`.chart-c.stack`): a total with its failed part. `data.error` on top, 2px apart.
- Horizontal (`.barrow`): a few groups with a name. Name, 8px bar on `data.track`, detail and value; 10 or 14px (`.t10`, `.t14`) when it is alone in a card. It can be selectable.
- Mini bars (`.minibars`): the trend inside a row, 118×24px, with no axis or legend.
- Axis: three marks (maximum, half and zero) and the dates, in mono 10.5px `text.tertiary`. Lines in `border.default`; the base, in `border.strong`. It always starts at zero, and there is one axis only.
- Legend (`.legend`): from two series on, top right, 12.5px `text.secondary` with an 8px square. With one series, the title says what it is.
- Bars: 4px radius on top only. The height goes in `--v`, as a percentage of the maximum; the height of the chart, in `--h` (160px).
- No data is not zero: a day without data carries a 3px dash in `data.none`, named in the legend.
- It goes in a `.setcard` with its title; the mini bars, in a row of data-table or record-list.
- Color: two series at most. No red that is not a failure, and no color per group.
- A single figure is kpi-strip; something that advances is progress-bar.
- In English, decimal point and comma for thousands; in Spanish, decimal comma and point for thousands.

## States

- **default**: As described in Variants.
- **hover**: The column on `surface.hover` and its value in a tooltip above the bar ("Dec 23 · 12 tickets").
- **active**: Selectable horizontal: the row on `accent.soft` (`aria-pressed`).
- **disabled**: Not applicable.
- **loading**: Title and chart area as `.shim`, of the same height. Without data: the title and "No data for these dates".
- **error**: "The chart could not be loaded" with Retry.

## Accessibility

- The chart is a single tab stop with an `aria-label` that sums it up. ← and → move through the columns and show the same tooltip; each column has its text ("Dec 20: 28 calls, 1 failed").
- On `surface.panel`, `data.main` is 5.2:1 in the light theme and 3.6:1 in the dark one. The two series are also told apart by their position and by the legend.
- The mini bars carry an `aria-label` with what matters ("Last 24 hours: 3 failed"); the exact figure is in the row.

## Domain value

In Kelan: tickets per day of an account, calls to the models with their failures, errors by origin and the last 24 hours of a channel.

## Platforms

- **web**: Triage app and Kelan in the browser. Below 980px the horizontal one hides its detail. Below 720px the chart takes the full width and shows one date out of four; tapping a column shows its value. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
