import type { ReactNode } from 'react'
import { tokens } from '@kairo/tokens'
import { Box, Pressable, Text } from './layout'
import { Skeleton } from './loading'
import { useMinWidth } from './lib/use-min-width'
import { px } from './lib/units'

// Row of key figures. A missing value shows as a dash, never a sample number;
// while loading each value is a skeleton bar; on error the values show a dash
// and one line with a retry action appears under the strip. The web variant is
// the onboarding count: large figures that rise with the scan, no skeleton.

type KpiItem = {
  label: string
  /** null or undefined: unknown, shown as a dash. */
  value: ReactNode | null | undefined
  /** Colors the value as urgent. */
  urgent?: boolean
}

type KpiStripProps = {
  items: readonly KpiItem[]
  loading?: boolean
  /** Message under the strip; marks every value unknown. */
  error?: string
  retryLabel?: string
  onRetry?: () => void
  /** web: the onboarding wizard's counts, three blocks on the sidebar surface with 56px figures. */
  variant?: 'app' | 'web'
}

function KpiStrip({ items, loading, error, retryLabel = 'Retry', onRetry, variant = 'app' }: KpiStripProps) {
  const web = variant === 'web'
  const wide = useMinWidth(720)
  if (web) {
    return (
      <Box grid gridTemplateColumns={`repeat(${items.length}, minmax(0, 1fr))`} gap={8}>
        {items.map((item) => (
          <Box
            key={item.label}
            display="flex"
            flexDirection="column"
            gap={8}
            paddingVertical={wide ? 20 : 16}
            paddingHorizontal={wide ? 24 : 16}
            backgroundColor={tokens['surface.sidebar']}
            borderRadius={px(tokens['radius.card'])}
          >
            <Text fontSize={15} color={tokens['text.secondary']}>
              {item.label}
            </Text>
            <Text fontSize={wide ? 56 : 36} lineHeight={wide ? 56 : 36} fontWeight={600} letterSpacing={wide ? -2.24 : -1.44} color={item.urgent ? tokens['color.bad-ink'] : tokens['text.primary']}>
              {error || item.value === null || item.value === undefined ? '—' : item.value}
            </Text>
          </Box>
        ))}
      </Box>
    )
  }
  return (
    <Box>
      <Box
        grid
        gridTemplateColumns={`repeat(${items.length}, 1fr)`}
        borderWidth={1}
        borderStyle="solid"
        borderColor={tokens['border.default']}
        borderRadius={12}
        backgroundColor={tokens['surface.panel']}
        overflowX="hidden"
      >
        {items.map((item, index) => (
          <Box
            key={item.label}
            paddingVertical={16}
            paddingHorizontal={18}
            borderRightWidth={index < items.length - 1 ? 1 : 0}
            borderStyle="solid"
            borderRightColor={tokens['border.default']}
          >
            <Text tag="div" display="block" font="mono" fontSize={10.5} letterSpacing={0.63} textTransform="uppercase" color={tokens['text.tertiary']}>
              {item.label}
            </Text>
            <Box marginTop={6} height={29} display="flex" alignItems="center">
              {loading ? (
                <Skeleton width={60} height={22} />
              ) : (
                <Text fontSize={24} fontWeight={600} letterSpacing={-0.48} lineHeightRatio={1.2} color={item.urgent ? tokens['color.bad-ink'] : tokens['text.primary']}>
                  {error || item.value === null || item.value === undefined ? '—' : item.value}
                </Text>
              )}
            </Box>
          </Box>
        ))}
      </Box>
      {error && (
        <Box role="alert" display="flex" alignItems="center" gap={8} marginTop={8}>
          <Text fontSize={12} color={tokens['color.bad-ink']}>
            {error}
          </Text>
          {onRetry && (
            <Pressable onClick={onRetry} fontSize={12} fontWeight={500} color={tokens['accent.ink']}>
              {retryLabel}
            </Pressable>
          )}
        </Box>
      )}
    </Box>
  )
}

export { KpiStrip }
export type { KpiStripProps, KpiItem }
