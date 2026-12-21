import { Fragment } from 'react'
import { tokens } from '@kairo/tokens'
import { Icon } from './icon'
import { Box, Text } from './layout'

// The plan comparison table: a real <table> with row lines, group rows, a
// feature column in text.secondary and the recommended column on the sidebar
// surface. Scrolls horizontally below 720px.

type PricingCell = string | boolean

type PricingRow = { id: string; feature: string; values: readonly PricingCell[] }
type PricingGroup = { id: string; title: string; rows: readonly PricingRow[] }

type PricingTableProps = {
  /** Plan names, one per value column. */
  plans: readonly string[]
  groups: readonly PricingGroup[]
  /** Index of the recommended column. */
  recommended?: number
  /** Screen-reader label of the first (empty) header cell. */
  featureLabel: string
  /** Accessible names of the check and the dash. */
  includedLabel: string
  notIncludedLabel: string
  caption?: string
}

const cell = (display: string) => ({ display: display as never })

const HIDDEN = { position: 'absolute', width: 1, height: 1, overflow: 'hidden', opacity: 0 } as const

const LINE = { borderBottomWidth: 1, borderStyle: 'solid', borderBottomColor: tokens['border.default'] } as const

function Value({ value, includedLabel, notIncludedLabel }: { value: PricingCell; includedLabel: string; notIncludedLabel: string }) {
  if (value === true) return <Icon name="check" size={16} strokeWidth={2.4} color={tokens['color.ok']} label={includedLabel} />
  if (value === false) return <Text aria-label={notIncludedLabel} color={tokens['text.tertiary']}>—</Text>
  return <Text fontSize={15} color={tokens['text.primary']}>{value}</Text>
}

function PricingTable({ plans, groups, recommended, featureLabel, includedLabel, notIncludedLabel, caption }: PricingTableProps) {
  const columns = plans.length + 1
  return (
    <Box overflowX="auto">
      <Box tag="table" minWidth={720} width="100%" {...cell('table')} fontSize={15}>
        {caption && (
          <Text tag="caption" {...HIDDEN}>
            {caption}
          </Text>
        )}
        <Box tag="thead" {...cell('table-header-group')}>
          <Box tag="tr" {...cell('table-row')}>
            <Text tag="th" scope="col" width="32%" padding={16} textAlign="left" {...cell('table-cell')} {...LINE}>
              <Text {...HIDDEN}>{featureLabel}</Text>
            </Text>
            {plans.map((plan, index) => (
              <Text
                key={plan}
                tag="th"
                scope="col"
                padding={16}
                textAlign="left"
                {...cell('table-cell')}
                {...LINE}
                fontSize={17}
                fontWeight={600}
                color={tokens['text.primary']}
                backgroundColor={index === recommended ? tokens['surface.sidebar'] : 'transparent'}
              >
                {plan}
              </Text>
            ))}
          </Box>
        </Box>
        <Box tag="tbody" {...cell('table-row-group')}>
          {groups.map((group) => (
            <Fragment key={group.id}>
              <Box tag="tr" {...cell('table-row')}>
                <Text
                  tag="th"
                  scope="rowgroup"
                  colSpan={columns}
                  {...cell('table-cell')}
                  paddingTop={32}
                  paddingBottom={16}
                  paddingHorizontal={16}
                  textAlign="left"
                  fontSize={17}
                  fontWeight={600}
                  color={tokens['text.primary']}
                >
                  {group.title}
                </Text>
              </Box>
              {group.rows.map((row) => (
                <Box key={row.id} tag="tr" {...cell('table-row')}>
                  <Text tag="th" scope="row" {...cell('table-cell')} padding={16} textAlign="left" fontWeight={400} color={tokens['text.secondary']} {...LINE}>
                    {row.feature}
                  </Text>
                  {row.values.map((value, index) => (
                    <Text
                      key={plans[index]}
                      tag="td"
                      {...cell('table-cell')}
                      padding={16}
                      {...LINE}
                      backgroundColor={index === recommended ? tokens['surface.sidebar'] : 'transparent'}
                    >
                      <Value value={value} includedLabel={includedLabel} notIncludedLabel={notIncludedLabel} />
                    </Text>
                  ))}
                </Box>
              ))}
            </Fragment>
          ))}
        </Box>
      </Box>
    </Box>
  )
}

export { PricingTable }
export type { PricingTableProps, PricingGroup, PricingRow, PricingCell }
