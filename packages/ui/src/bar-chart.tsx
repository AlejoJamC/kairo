import { useState, type ReactNode } from 'react'
import { tokens } from '@kairo/tokens'
import { Button } from './button'
import { Box, Pressable, Text } from './layout'
import { Skeleton } from './loading'
import { useMinWidth } from './lib/use-min-width'
import { px } from './lib/units'

// The only bar chart of the system: amounts between days, groups or versions.
// It starts at zero, has one axis and never colors a group.

type BarTone = 'main' | 'reference' | 'error' | 'none'

const FILL: Record<BarTone, string> = {
  main: tokens['data.main'],
  reference: tokens['data.reference'],
  error: tokens['data.error'],
  none: tokens['data.none'],
}

type LegendItem = { label: string; tone: BarTone | 'warn' | 'pending' }

const LEGEND_FILL: Record<LegendItem['tone'], string> = { ...FILL, warn: tokens['color.warn'], pending: tokens['data.track'] }

function ChartLegend({ items }: { items: readonly LegendItem[] }) {
  return (
    <Box display="flex" flexWrap="wrap" justifyContent="flex-end" alignItems="center" columnGap={14} rowGap={4}>
      {items.map((item) => (
        <Box key={item.label} tag="span" display="inline-flex" alignItems="center" gap={6}>
          <Box tag="span" width={8} height={8} borderRadius={2} backgroundColor={LEGEND_FILL[item.tone]} aria-hidden />
          <Text fontSize={12.5} color={tokens['text.secondary']}>{item.label}</Text>
        </Box>
      ))}
    </Box>
  )
}

type ChartColumn = {
  id: string
  /** Date or range under the column. */
  label: string
  /** The column in words ("Dec 20: 28 calls, 1 failed"). */
  tip: string
  /** One value per series; null is a day without data, not zero. */
  values: readonly number[] | null
}

type BarChartProps = {
  /** Series in drawing order. Stacked: the total first, its failed part second. */
  series: readonly { id: string; tone: 'main' | 'reference' | 'error' }[]
  columns: readonly ChartColumn[]
  stacked?: boolean
  height?: number
  /** Sums the chart up; the accessible name of its single tab stop. */
  summary: string
  formatValue?: (value: number) => string
  loading?: boolean
  emptyLabel: string
  error?: { message: string; retryLabel: string; onRetry: () => void }
}

/** The next round figure at or above `value`, so that its half is a round figure too. */
function niceMax(value: number): number {
  if (value <= 0) return 1
  const step = 10 ** Math.floor(Math.log10(value))
  const unit = value / step
  return ([1, 2, 4, 5, 8, 10].find((candidate) => unit <= candidate) ?? 10) * step
}

const size = (value: number, max: number) => `${Math.max(0, Math.min(100, (value / max) * 100))}%` as never

function BarChart({ series, columns, stacked, height = 160, summary, formatValue = String, loading, emptyLabel, error }: BarChartProps) {
  const [active, setActive] = useState<number | null>(null)
  const wide = useMinWidth(px(tokens['layout.breakpoint-mobile']))
  const totals = columns.map((column) => (column.values ? (stacked ? column.values.reduce((sum, value) => sum + value, 0) : Math.max(0, ...column.values)) : 0))
  const max = niceMax(Math.max(0, ...totals))

  if (error) {
    return (
      <Box role="alert" display="flex" flexDirection="column" alignItems="center" justifyContent="center" gap={10} height={height}>
        <Text fontSize={13} color={tokens['color.bad-ink']}>{error.message}</Text>
        <Button variant="secondary" onPress={error.onRetry}>{error.retryLabel}</Button>
      </Box>
    )
  }
  if (loading) return <Skeleton width="100%" height={height} />
  if (columns.length === 0) {
    return (
      <Box display="flex" alignItems="center" justifyContent="center" height={height}>
        <Text fontSize={13} color={tokens['text.tertiary']}>{emptyLabel}</Text>
      </Box>
    )
  }

  const move = (delta: number) => setActive((current) => Math.max(0, Math.min(columns.length - 1, (current ?? (delta > 0 ? -1 : columns.length)) + delta)))

  return (
    <Box
      role="group"
      aria-label={summary}
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') {
          event.preventDefault()
          move(1)
        } else if (event.key === 'ArrowLeft') {
          event.preventDefault()
          move(-1)
        }
      }}
      onBlur={() => setActive(null)}
      onMouseLeave={() => setActive(null)}
    >
      <Box display="flex" gap={8}>
        <Box display="flex" flexDirection="column" justifyContent="space-between" alignItems="flex-end" height={height} aria-hidden>
          {[max, max / 2, 0].map((mark) => (
            <Text key={mark} font="mono" fontSize={10.5} lineHeightRatio={1} color={tokens['text.tertiary']}>{formatValue(mark)}</Text>
          ))}
        </Box>
        <Box position="relative" flexGrow={1} flexShrink={1} flexBasis="0%" minWidth={0} height={height}>
          {[0, 50].map((top) => (
            <Box key={top} position="absolute" left={0} right={0} top={`${top}%` as never} height={1} backgroundColor={tokens['border.default']} aria-hidden />
          ))}
          <Box position="absolute" left={0} right={0} bottom={0} height={1} backgroundColor={tokens['border.strong']} aria-hidden />
          <Box position="absolute" top={0} right={0} bottom={0} left={0} display="flex" alignItems="stretch" gap={wide ? 4 : 2}>
            {columns.map((column, index) => (
              <Box
                key={column.id}
                role="img"
                aria-label={column.tip}
                position="relative"
                display="flex"
                flexDirection={stacked ? 'column-reverse' : 'row'}
                alignItems={stacked ? 'center' : 'flex-end'}
                justifyContent={stacked ? 'flex-start' : 'center'}
                gap={2}
                flexGrow={1}
                flexShrink={1}
                flexBasis="0%"
                minWidth={0}
                borderRadius={4}
                backgroundColor={active === index ? tokens['surface.hover'] : 'transparent'}
                onMouseEnter={() => setActive(index)}
                onClick={() => setActive(index)}
              >
                {column.values === null ? (
                  <Box width={14} maxWidth="100%" height={3} alignSelf={stacked ? 'center' : 'flex-end'} backgroundColor={FILL.none} />
                ) : (
                  column.values.map((value, seriesIndex) =>
                    value > 0 ? (
                      <Box
                        key={series[seriesIndex]!.id}
                        width={stacked ? '100%' : undefined}
                        maxWidth={14}
                        flexGrow={stacked ? 0 : 1}
                        flexShrink={1}
                        height={size(value, max)}
                        borderTopLeftRadius={4}
                        borderTopRightRadius={4}
                        backgroundColor={FILL[series[seriesIndex]!.tone]}
                      />
                    ) : null,
                  )
                )}
                {active === index && (
                  <Box role="tooltip" position="absolute" bottom="100%" zIndex={tokens['z.tip']} paddingHorizontal={8} paddingVertical={4} borderRadius={px(tokens['radius.control'])} backgroundColor={tokens['surface.panel']} boxShadow={tokens['shadow.pop']} pointerEvents="none" {...(index > columns.length / 2 ? { right: 0 } : { left: 0 })}>
                    <Text fontSize={12} color={tokens['text.primary']} whiteSpace="nowrap">{column.tip}</Text>
                  </Box>
                )}
              </Box>
            ))}
          </Box>
        </Box>
      </Box>
      <Box display="flex" gap={wide ? 4 : 2} paddingTop={6} paddingLeft={32} aria-hidden>
        {columns.map((column, index) => (
          <Box key={column.id} display="flex" justifyContent="center" flexGrow={1} flexShrink={1} flexBasis="0%" minWidth={0}>
            <Text font="mono" fontSize={10.5} color={tokens['text.tertiary']} whiteSpace="nowrap">
              {wide || index % 4 === 0 ? column.label : ''}
            </Text>
          </Box>
        ))}
      </Box>
    </Box>
  )
}

type BarRow = {
  id: string
  /** Name of the group: text, or text with its dot. */
  name: ReactNode
  /** One bar, or two to compare (reference first). */
  values: readonly { value: number; tone?: 'main' | 'reference' | 'error' }[]
  /** Detail before the value ("38 emails"). */
  detail?: string
  /** The value, already formatted. */
  display?: ReactNode
}

type BarRowsProps = {
  rows: readonly BarRow[]
  /** The value that fills the track; the largest of the rows by default. */
  max?: number
  /** Bar height: 8px beside other content, 10 or 14px alone in a card. */
  thickness?: 8 | 10 | 14
  onSelect?: (id: string) => void
  selectedId?: string | null
  /** Accessible name of the list. */
  label: string
}

/** Horizontal bars: a few groups with a name. */
function BarRows({ rows, max, thickness = 8, onSelect, selectedId, label }: BarRowsProps) {
  const mid = useMinWidth(px(tokens['layout.breakpoint']))
  const top = max ?? Math.max(1, ...rows.flatMap((row) => row.values.map((item) => item.value)))
  return (
    <Box tag="ul" aria-label={label} margin={0} padding={0} listStyle="none" display="flex" flexDirection="column" gap={onSelect ? 2 : 12}>
      {rows.map((row) => {
        const body = (
          <>
            <Box width={mid ? 150 : 110} flexShrink={0} minWidth={0} textAlign="left">
              <Text fontSize={13} color={tokens['text.primary']}>{row.name}</Text>
            </Box>
            <Box display="flex" flexDirection="column" gap={4} flexGrow={1} flexShrink={1} flexBasis="0%" minWidth={40}>
              {row.values.map((item, index) => (
                <Box key={index} height={thickness} borderRadius={999} backgroundColor={tokens['data.track']} overflow="hidden">
                  <Box height={thickness} borderRadius={999} width={size(item.value, top)} backgroundColor={FILL[item.tone ?? 'main']} />
                </Box>
              ))}
            </Box>
            {row.detail && mid && <Text font="mono" fontSize={12} color={tokens['text.tertiary']} whiteSpace="nowrap">{row.detail}</Text>}
            {row.display !== undefined && (
              <Box minWidth={40} display="flex" justifyContent="flex-end">
                <Text font="mono" fontSize={12} color={tokens['text.primary']} textAlign="right">{row.display}</Text>
              </Box>
            )}
          </>
        )
        return (
          <Box key={row.id} tag="li">
            {onSelect ? (
              <Pressable
                aria-pressed={selectedId === row.id}
                onClick={() => onSelect(row.id)}
                display="flex"
                alignItems="center"
                gap={14}
                width="100%"
                minHeight={42}
                paddingHorizontal={12}
                borderRadius={px(tokens['radius.row'])}
                backgroundColor={selectedId === row.id ? tokens['accent.soft'] : 'transparent'}
                hoverStyle={selectedId === row.id ? undefined : { backgroundColor: tokens['surface.hover'] }}
              >
                {body}
              </Pressable>
            ) : (
              <Box display="flex" alignItems="center" gap={14}>{body}</Box>
            )}
          </Box>
        )
      })}
    </Box>
  )
}

type MiniBarsProps = {
  /** One bar per slot; null is a slot without data. */
  values: readonly ({ value: number; tone?: 'main' | 'error' } | null)[]
  /** What matters of it ("Last 24 hours: 3 failed"). */
  label: string
  width?: number
  height?: number
}

/** The trend inside a row, with no axis or legend. */
function MiniBars({ values, label, width = 118, height = 24 }: MiniBarsProps) {
  const max = Math.max(1, ...values.map((item) => item?.value ?? 0))
  return (
    <Box role="img" aria-label={label} display="flex" alignItems="flex-end" gap={1} width={width} height={height} flexShrink={0}>
      {values.map((item, index) => (
        <Box key={index} flexGrow={1} flexShrink={1} flexBasis="0%" minWidth={0} height={item ? size(Math.max(item.value, max * 0.08), max) : 3} borderTopLeftRadius={1} borderTopRightRadius={1} backgroundColor={item ? FILL[item.tone ?? 'main'] : FILL.none} />
      ))}
    </Box>
  )
}

export { BarChart, BarRows, MiniBars, ChartLegend }
export type { BarChartProps, BarRowsProps, MiniBarsProps, ChartColumn, BarRow, LegendItem }
