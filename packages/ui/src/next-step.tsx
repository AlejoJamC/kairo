import type { ReactNode } from 'react'
import { tokens } from '@kairo/tokens'
import { KairoCharacter } from './kairo-character'
import { Box, Text } from './layout'
import { px } from './lib/units'
import { useMinWidth } from './lib/use-min-width'
import { Skeleton } from './loading'

// The action Kairo recommends for the ticket, with its source. The only filled
// color surface inside the panels: blue appears only when there is a
// recommendation to follow. Its actions execute nothing by themselves.

type NextStepProps = {
  /** "Next step". */
  label: string
  /** Accessible name of the region, "Recommended next step". */
  regionLabel: string
  /** ready: blue card. loading, empty and error are neutral. */
  state?: 'ready' | 'loading' | 'empty' | 'error'
  /** What to do, or why there is no recommendation. */
  title?: string
  /** Where it comes from, "Based on KB-014 and case KAI-892". */
  source?: string
  /** The confidence of the recommendation, 0 to 1, shown as data. */
  confidence?: number | null
  /** Title of the confidence, "Recommendation confidence". */
  confidenceTitle?: string
  /** The wide card of Knowledge, with the character. */
  wide?: boolean
  /** The actions: in `ready`, a white Button and, when it applies, a clear one. */
  children?: ReactNode
}

function NextStep({ label, regionLabel, state = 'ready', title, source, confidence, confidenceTitle, wide, children }: NextStepProps) {
  const roomy = useMinWidth(px(tokens['layout.breakpoint-mobile']))
  const ready = state === 'ready'
  const muted = ready ? tokens['text.onAccent'] : tokens['text.secondary']
  return (
    <Box
      tag="section"
      aria-label={regionLabel}
      aria-busy={state === 'loading' || undefined}
      display="flex"
      flexDirection={wide && roomy ? 'row' : 'column'}
      alignItems={wide && roomy ? 'center' : 'stretch'}
      gap={wide ? 18 : 12}
      paddingTop={wide ? 16 : 14}
      paddingHorizontal={wide ? 20 : 16}
      paddingBottom={16}
      borderRadius={px(tokens['radius.dialog'])}
      backgroundColor={ready ? tokens['field.blue'] : tokens['surface.sunken']}
      color={ready ? tokens['text.onAccent'] : tokens['text.primary']}
    >
      {wide && <KairoCharacter size={56} />}
      <Box display="flex" flexDirection="column" gap={wide ? 3 : 12} flexGrow={wide ? 1 : 0} flexShrink={1} flexBasis={wide && roomy ? '0%' : 'auto'} minWidth={0}>
        <Box display="flex" alignItems="center" gap={8}>
          <Text fontSize={12} fontWeight={500} color={muted}>
            {label}
          </Text>
          <Box flexGrow={1} />
          {ready && typeof confidence === 'number' && (
            <Text font="mono" fontSize={11} title={confidenceTitle}>
              {confidence.toFixed(2)}
            </Text>
          )}
        </Box>
        {state === 'loading' ? (
          <Box display="flex" flexDirection="column" gap={8}>
            <Skeleton height={14} width="80%" />
            <Skeleton height={10} width="55%" />
          </Box>
        ) : (
          <Box display="flex" flexDirection="column" gap={3}>
            <Text tag="div" display="block" fontSize={roomy ? 15 : 17} fontWeight={600} lineHeightRatio={1.4}>
              {title}
            </Text>
            {source && (
              <Text tag="div" display="block" fontSize={12} color={muted}>
                {source}
              </Text>
            )}
          </Box>
        )}
      </Box>
      {state !== 'loading' && children && (
        <Box display="flex" flexWrap="wrap" gap={8} flexShrink={0}>
          {children}
        </Box>
      )}
    </Box>
  )
}

export { NextStep }
export type { NextStepProps }
