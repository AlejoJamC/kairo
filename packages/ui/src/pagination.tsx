import { tokens } from '@kairo/tokens'
import { Button } from './button'
import { Box, Text } from './layout'
import { useMinWidth } from './lib/use-min-width'
import { px } from './lib/units'

// Foot of a long list read by pages: which part is shown and two buttons. When
// everything fits in one page it is not shown.

type PaginationProps = {
  /** First row is page 0. */
  page: number
  pageSize: number
  total: number
  onPageChange: (page: number) => void
  labels: {
    /** Accessible name of the navigation ("Pages"). */
    nav: string
    previous: string
    next: string
    /** "16–30 of 64". */
    range: (from: number, to: number, total: number) => string
  }
  loading?: boolean
}

function Pagination({ page, pageSize, total, onPageChange, labels, loading }: PaginationProps) {
  const wide = useMinWidth(px(tokens['layout.breakpoint-mobile']))
  if (total <= pageSize) return null
  const from = page * pageSize + 1
  const to = Math.min(total, from + pageSize - 1)
  const height = wide ? undefined : 44
  return (
    <Box tag="nav" aria-label={labels.nav} aria-busy={loading || undefined} display="flex" flexWrap="wrap" alignItems="center" justifyContent="space-between" gap={12}>
      <Text aria-live="polite" font="mono" fontSize={12} color={tokens['text.tertiary']}>
        {labels.range(from, to, total)}
      </Text>
      <Box display="flex" gap={8}>
        <Button variant="secondary" {...(height ? { height } : null)} disabled={page === 0 || loading} onPress={() => onPageChange(page - 1)}>
          {labels.previous}
        </Button>
        <Button variant="secondary" {...(height ? { height } : null)} disabled={to >= total || loading} onPress={() => onPageChange(page + 1)}>
          {labels.next}
        </Button>
      </Box>
    </Box>
  )
}

export { Pagination }
export type { PaginationProps }
