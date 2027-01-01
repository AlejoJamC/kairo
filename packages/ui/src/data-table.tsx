import { Fragment, useState } from 'react'
import type { ReactNode } from 'react'
import { tokens } from '@kairo/tokens'
import { Avatar } from './avatar'
import { Button } from './button'
import { Box, Text } from './layout'
import { Skeleton } from './loading'
import { useMinWidth } from './lib/use-min-width'
import { px } from './lib/units'

// The data table of a page: a real <table> with no card around, a quiet header
// with the only line of the table and rows that open a record when a handler is
// given. Columns leave as the dashboard narrows; on a phone the header does too.

type DataTableColumn<Row> = {
  id: string
  header: ReactNode
  /** CSS width of the column, for example "34%". */
  width?: string
  /** Narrowest dashboard that shows it: tablet from 720px, desktop from 980px. */
  from?: 'tablet' | 'desktop'
  /** Numbers and times go on the right, in mono. */
  align?: 'right'
  render: (row: Row, state: { hovered: boolean }) => ReactNode
}

type DataTableProps<Row> = {
  columns: readonly DataTableColumn<Row>[]
  rows: readonly Row[]
  rowKey: (row: Row) => string
  onRowClick?: (row: Row) => void
  /** Key of the row whose record is open. */
  selectedKey?: string | null
  /** Rows that just arrived: tinted and faded in. */
  isNewRow?: (row: Row) => boolean
  /** Accessible name of the table. */
  label: string
  loading?: boolean
  error?: { message: string; retryLabel: string; onRetry: () => void }
  /** Shown when there are no rows. */
  emptyLabel: string
  /** More columns than fit: the table keeps this width and scrolls inside its box. */
  minWidth?: number
  /** Grouped rows: a row with the name and the count opens each group. */
  group?: (row: Row) => { key: string; label: string; count: number }
  /** Total row: what goes under each column, by column id. */
  footer?: Partial<Record<string, ReactNode>>
  /** Rows chosen with a checkbox, which is not the same as the open one. */
  chosenKeys?: readonly string[]
}

const display = (value: string) => ({ display: value as never })

const HIDDEN = { position: 'absolute', width: 1, height: 1, overflow: 'hidden', opacity: 0 } as const

/** Padding of a cell and the rounded ends of its row. */
function cellStyle(index: number, count: number) {
  const radius = px(tokens['radius.row'])
  return {
    ...display('table-cell'),
    paddingVertical: 10,
    paddingHorizontal: 12,
    verticalAlign: 'middle' as never,
    textAlign: 'left' as const,
    fontSize: 13,
    borderTopLeftRadius: index === 0 ? radius : 0,
    borderBottomLeftRadius: index === 0 ? radius : 0,
    borderTopRightRadius: index === count - 1 ? radius : 0,
    borderBottomRightRadius: index === count - 1 ? radius : 0,
  }
}

function DataTable<Row>({ columns, rows, rowKey, onRowClick, selectedKey, isNewRow, label, loading, error, emptyLabel, minWidth, group, footer, chosenKeys }: DataTableProps<Row>) {
  const [hoveredKey, setHoveredKey] = useState<string | null>(null)
  const tablet = useMinWidth(px(tokens['layout.breakpoint-mobile']))
  const desktop = useMinWidth(px(tokens['layout.breakpoint']))
  const shown = columns.filter((column) => (column.from === 'desktop' ? desktop : column.from === 'tablet' ? tablet : true))
  const message = error ? (
    <Box display="flex" flexDirection="column" alignItems="center" gap={10}>
      <Text fontSize={13} color={tokens['color.bad-ink']}>
        {error.message}
      </Text>
      <Button variant="secondary" onPress={error.onRetry}>
        {error.retryLabel}
      </Button>
    </Box>
  ) : !loading && rows.length === 0 ? (
    <Text display="block" textAlign="center" fontSize={13} color={tokens['text.tertiary']}>
      {emptyLabel}
    </Text>
  ) : null
  const head = tablet || !!minWidth
  const table = (
    <Box tag="table" aria-label={label} aria-busy={loading || undefined} width="100%" minWidth={minWidth} {...display('table')} {...({ borderCollapse: 'collapse', tableLayout: 'fixed' } as object)}>
      <Box tag="thead" {...(head ? display('table-header-group') : HIDDEN)}>
        <Box tag="tr" {...display('table-row')}>
          {shown.map((column) => (
            <Text
              key={column.id}
              tag="th"
              scope="col"
              width={column.width}
              {...display('table-cell')}
              paddingVertical={8}
              paddingHorizontal={12}
              textAlign={column.align ?? 'left'}
              fontSize={12}
              fontWeight={500}
              color={tokens['text.tertiary']}
              borderBottomWidth={1}
              borderStyle="solid"
              borderBottomColor={tokens['border.default']}
            >
              {column.header}
            </Text>
          ))}
        </Box>
      </Box>
      <Box tag="tbody" {...display('table-row-group')}>
        {message ? (
          <Box tag="tr" {...display('table-row')}>
            <Text tag="td" colSpan={shown.length} {...display('table-cell')} paddingVertical={32}>
              {message}
            </Text>
          </Box>
        ) : loading ? (
          [0, 1, 2, 3, 4, 5].map((row) => (
            <Box tag="tr" key={row} {...display('table-row')}>
              {shown.map((column, index) => (
                <Text key={column.id} tag="td" {...cellStyle(index, shown.length)}>
                  <Skeleton height={11} width={index === 0 ? '60%' : '70%'} />
                </Text>
              ))}
            </Box>
          ))
        ) : (
          rows.map((row, position) => {
            const key = rowKey(row)
            const hovered = hoveredKey === key
            const selected = selectedKey === key
            const background = selected
              ? tokens['accent.soft']
              : chosenKeys?.includes(key)
                ? tokens['surface.sidebar']
                : hovered && onRowClick
                ? tokens['surface.hover']
                : (isNewRow?.(row) ?? false)
                  ? tokens['accent.soft']
                  : 'transparent'
            const heading = group?.(row)
            const opens = heading && (position === 0 || group!(rows[position - 1]!).key !== heading.key)
            return (
              <Fragment key={key}>
              {opens && (
                <Box tag="tr" {...display('table-row')}>
                  <Text tag="th" scope="rowgroup" colSpan={shown.length} {...display('table-cell')} textAlign="left" paddingTop={18} paddingBottom={6} paddingHorizontal={12} fontSize={13} fontWeight={600} color={tokens['text.primary']}>
                    {heading.label}{' '}
                    <Text font="mono" fontSize={12} fontWeight={400} color={tokens['text.tertiary']}>{heading.count}</Text>
                  </Text>
                </Box>
              )}
              <Box
                tag="tr"
                {...display('table-row')}
                aria-selected={selected || undefined}
                tabIndex={onRowClick ? 0 : undefined}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                onMouseEnter={() => setHoveredKey(key)}
                onMouseLeave={() => setHoveredKey(null)}
                onKeyDown={
                  onRowClick
                    ? (event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault()
                          onRowClick(row)
                        }
                      }
                    : undefined
                }
                cursor={onRowClick ? 'pointer' : 'default'}
                fadeIn={isNewRow?.(row) ?? false}
              >
                {shown.map((column, index) => (
                  <Text
                    key={column.id}
                    tag={index === 0 ? 'th' : 'td'}
                    scope={index === 0 ? 'row' : undefined}
                    {...cellStyle(index, shown.length)}
                    fontWeight={400}
                    backgroundColor={background}
                    {...(column.align ? { textAlign: column.align, fontFamily: tokens['font.family.mono'] as never, fontSize: 12 } : null)}
                  >
                    {column.render(row, { hovered })}
                  </Text>
                ))}
              </Box>
              </Fragment>
            )
          })
        )}
      </Box>
      {footer && !message && !loading && (
        <Box tag="tfoot" {...display('table-footer-group')}>
          <Box tag="tr" {...display('table-row')}>
            {shown.map((column) => (
              <Text key={column.id} tag="td" {...display('table-cell')} paddingVertical={9} paddingHorizontal={12} textAlign={column.align ?? 'left'} font={column.align ? 'mono' : undefined} fontSize={12} fontWeight={500} color={tokens['text.secondary']} borderTopWidth={1} borderStyle="solid" borderTopColor={tokens['border.default']}>
                {footer[column.id]}
              </Text>
            ))}
          </Box>
        </Box>
      )}
    </Box>
  )
  if (!minWidth) return table
  return (
    <Box role="region" aria-label={label} tabIndex={0} maxWidth="100%" overflowX="auto">
      {table}
    </Box>
  )
}

type DataTableMainCellProps = {
  name: string
  /** Seed for the avatar color. */
  seed: string
  /** Mono sub-line. */
  sub?: string
  /** Draft badge or similar, after the name. */
  badge?: ReactNode
}

function DataTableMainCell({ name, seed, sub, badge }: DataTableMainCellProps) {
  return (
    <Box display="flex" alignItems="center" gap={10} minWidth={0}>
      <Avatar name={name} seed={seed} size={32} />
      <Box minWidth={0} flexGrow={1} flexShrink={1} flexBasis="0%">
        <Box display="flex" alignItems="center" gap={6}>
          <Text fontWeight={500} color={tokens['text.primary']} overflow="hidden" textOverflow="ellipsis" whiteSpace="nowrap">
            {name}
          </Text>
          {badge}
        </Box>
        {sub && (
          <Text tag="div" display="block" font="mono" fontSize={11} color={tokens['text.tertiary']} overflow="hidden" textOverflow="ellipsis" whiteSpace="nowrap">
            {sub}
          </Text>
        )}
      </Box>
    </Box>
  )
}

export { DataTable, DataTableMainCell }
export type { DataTableProps, DataTableColumn, DataTableMainCellProps }
