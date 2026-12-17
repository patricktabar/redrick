## Charts

## Purpose

Recharts, wrapped so a chart cannot invent a colour. Every series reads `--rdk-chart-1…8` in order, chrome reads `chart.grid` / `chart.axis` / `chart.label`, and every chart ships a data-table fallback because a picture is not data.

## Anatomy

| Part                                                    | RAC export   | Responsibility                                    |
| ------------------------------------------------------- | ------------ | ------------------------------------------------- |
| `LineChart` / `BarChart` / `AreaChart` / `ScatterChart` | — (Recharts) | the plot: grid, axes, tooltip, series             |
| `ChartFrame`                                            | —            | title, description, legend and the table fallback |
| `ChartTable`                                            | —            | the numbers, inside a `<details>` disclosure      |
| `ChartTooltip`                                          | —            | tokenised tooltip body rendered by Recharts       |

## Usage

```tsx

<LineChart
  title='Revenue vs costs'
  description='Last six months, in USD'
  data={monthly}
  series={[
    { key: 'revenue', label: 'Revenue', format: (v) => `$${v}` },
    { key: 'costs', label: 'Costs', format: (v) => `$${v}` },
  ]}
  xKey='month'
  xLabel='Month'
/>;
```

<!-- canvas: Line -->

## Palette

Series colour comes from position, not from the data: the first series is always `chart-1`. Nine series restart the cycle, which is a signal to split the chart rather than a feature.

| Role            | Token                             |
| --------------- | --------------------------------- |
| Series          | `--rdk-chart-1` … `--rdk-chart-8` |
| Grid            | `--rdk-chart-grid`                |
| Axis            | `--rdk-chart-axis`                |
| Tick labels     | `--rdk-chart-label`               |
| Track (not yet) | `--rdk-chart-track`               |
| Ordered buckets | `--rdk-chart-sequential-1…5`      |

<!-- canvas: Bars -->

<!-- canvas: Stacked -->

<!-- canvas: Area -->

<!-- canvas: Scatter -->

Two measured values against each other. Ordered categories (weekdays, buckets) can take the
sequential ramp with `sequential` on `BarChart` instead of the categorical palette — intensity then
means "more", the way the colour ramp is designed to be read.

<!-- canvas: Sequential -->

## Fill

Bars are filled with a vertical gradient: a step of the series colour **16% lighter at the top** down
to the series colour at the baseline. It gives the bars direction without inventing a second colour,
and it is the same rule in light and dark. Sequential bars stay flat — their meaning is the ramp
itself, and a gradient on top of a ramp is two scales fighting.

Areas keep a solid 18% wash with a 2px stroke; a gradient there would muddy the overlap between
stacked series.

## Sizes

`height` sets the plot box; the frame, legend and table flow around it.

<!-- canvas: SingleSeries -->

## States

| State         | Behaviour                                                                                |
| ------------- | ---------------------------------------------------------------------------------------- |
| hover         | tooltip with the series name and the formatted value                                     |
| no data       | the frame still renders its title; the plot is empty and the table shows the header only |
| hidden legend | `showLegend={false}` for sparkline-sized charts                                          |
| hidden grid   | `showGrid={false}` when the chart sits on a tinted surface                               |

## Tokens

| Variable                          | Default                          |
| --------------------------------- | -------------------------------- |
| `--rdk-chart-1` … `--rdk-chart-8` | categorical seeds, OKLCH-derived |
| `--rdk-chart-grid`                | `--rdk-color-neutral-4`          |
| `--rdk-chart-axis`                | `--rdk-color-neutral-8`          |
| `--rdk-chart-label`               | `--rdk-color-neutral-11`         |
| `--rdk-chart-track`               | `--rdk-color-neutral-5`          |
| `--rdk-chart-sequential-1…5`      | accent ramp 3, 5, 7, 9, 11       |

`--rdk-chart-track` is the fill for the part of a bar that has not happened yet — a progress row, a schedule, a
budget consumed. It is the one chart role that is *quiet*: `chart-sequential-1` and `chart-grid` measure 1.16:1 and
1.24:1 on the light card, a 6px bar you cannot see, and the categorical seeds are all saturated. The track wants
about 1.5:1 against the card face in **each** scheme, which is what `neutral-5` gives — an alias, not a new ramp
step, because the value already exists in both ramps and a border token used as a fill is not a role.

Pick it by what the empty part means, not by what is left over. A filled bar and an unfilled one are one quantity
seen two ways; the moment the empty part is a different *thing* — a target, a capacity, an estimate — it is a second
series and it takes a categorical colour.

## Accessibility

- The plot is `role="img"` with the chart title as its accessible name, and the table below is the real content.
- `ChartTable` renders one row per data point and one column per series, with a row header on the category.
- The legend repeats the series names as text, so colour is never the only carrier of identity.
- The tooltip is a supplementary view: nothing in it is required to understand the chart.

## Legend

The swatch matches the shape in the plot, not just its colour: a rule with the active dot for a line
chart, a filled wash for an area, a rounded square for a bar, a dot for a scatter. Colour alone is a
weak carrier — shape survives greyscale printing, colour-blind palettes and a glance.

```tsx
<LineChart … />
```

The marker is chosen by the wrapper (`marker` on `ChartFrame`, so a hand-built chart can pass it too).

## Extending a chart

The wrappers are a layer over Recharts, not a replacement: anything Recharts can draw is one child
away. `ReferenceLine`, `ReferenceArea`, `Brush`, `Legend` and the rest are re-exported from this
package so a consumer never depends on Recharts directly.

```tsx

<BarChart title='Revenue vs costs' data={monthly} series={series} xKey='month'>
  <ReferenceLine y={1500} stroke='var(--rdk-chart-axis)' strokeDasharray='4 4' />
</BarChart>
```

For a chart the wrappers do not cover, compose Recharts yourself and take the styling from
`chartTheme`: palette, axis props, grid props, stroke width, fill opacity, margins and the 280px
height all live in that object. The rule is that the theme object is the only place a chart colour or
a tick size is decided.

<!-- canvas: WithReference -->

## Composition recipes

**In a dashboard card**

```tsx
<section className='card'>
  <LineChart
    title='Revenue'
    data={rows}
    series={series}
    xKey='month'
    height={200}
    showLegend={false}
  />
</section>
```

**Ordered buckets**

```tsx
<BarChart
  title='Users by plan'
  data={plans}
  series={[{ key: 'users', label: 'Users' }]}
  xKey='plan'
/>
```

**Two series, formatted money**

```tsx
<AreaChart
  title='Spend'
  data={rows}
  series={moneySeries}
  xKey='month'
  stacked
/>
```

## Do / Don't

| Do                                     | Don't                                    |
| -------------------------------------- | ---------------------------------------- |
| Keep series order stable across charts | Reorder series so colours change meaning |
| Let the table carry the numbers        | Encode values only in bar length         |
| Cap a chart at ~6 series               | Plot 12 lines and call it a palette      |

## Related

Foundations/Color · Guides/Data display · Components/Table
