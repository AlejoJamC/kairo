import type { ReactNode } from 'react'
import { tokens } from '@kairo/tokens'
import { px } from './lib/units'
import { Box, Text } from './layout'

// The action Kairo recommends for the ticket, below the brief when it opens.
// One recommendation with its confidence and its source; its actions execute
// nothing by themselves.

type NextStepProps = {
  /** "NEXT STEP". */
  label: string
  /** Accessible name of the region, "Recommended next step". */
  regionLabel: string
  /** What to do. */
  title: string
  /** Where it comes from, "Based on KB-014 and case KAI-892". */
  source: string
  /** The confidence of the recommendation, 0 to 1. */
  confidence: number
  /** Title of the confidence, "Recommendation confidence". */
  confidenceTitle: string
  /** The actions: a primary small Button and a secondary one. */
  children: ReactNode
}

/** The tiers of the confidence ring: above 0.90 ok, 0.70 to 0.90 warn. Below 0.70 is not designed. */
function confidenceColor(value: number): string {
  if (value > 0.9) return tokens['color.ok']
  if (value >= 0.7) return tokens['color.warn']
  return tokens['text.secondary']
}

function NextStep({ label, regionLabel, title, source, confidence, confidenceTitle, children }: NextStepProps) {
  return (
    <Box
      tag="section"
      aria-label={regionLabel}
      display="flex"
      flexDirection="column"
      gap={10}
      paddingTop={12}
      paddingHorizontal={14}
      paddingBottom={14}
      backgroundColor={tokens['surface.panel']}
      borderWidth={1}
      borderStyle="solid"
      borderColor={tokens['border.default']}
      borderRadius={px(tokens['radius.card'])}
    >
      <Box display="flex" alignItems="center" gap={8}>
        <Text font="mono" fontSize={10.5} letterSpacing={0.63} textTransform="uppercase" color={tokens['text.tertiary']}>
          {label}
        </Text>
        <Box flexGrow={1} />
        <Text font="mono" fontSize={11} color={confidenceColor(confidence)} title={confidenceTitle}>
          {confidence.toFixed(2)}
        </Text>
      </Box>
      <Box display="flex" flexDirection="column" gap={3}>
        <Text tag="div" display="block" fontSize={13.5} fontWeight={500} lineHeight={18.9} color={tokens['text.primary']}>
          {title}
        </Text>
        <Text tag="div" display="block" fontSize={12} color={tokens['text.tertiary']}>
          {source}
        </Text>
      </Box>
      <Box display="flex" flexWrap="wrap" gap={6}>
        {children}
      </Box>
    </Box>
  )
}

export { NextStep }
export type { NextStepProps }
