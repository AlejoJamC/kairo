import type { ReactNode } from 'react'
import { tokens } from '@kairo/tokens'
import { Callout } from './callout'
import { Icon } from './icon'
import { Box, Text } from './layout'
import { Skeleton } from './loading'
import { Segmented } from './segmented'

// An AI-generated reply draft. The AI never sends: every action is the
// agent's. The assistant variant offers Copy and Insert into reply; the web
// variant offers Regenerate, Edit and Send and resolve.

type DraftCardProps = {
  /** "DRAFT AI" badge text. */
  badge: string
  /** "Re: [subject]" or the source. */
  heading?: string
  /** Mono source and confidence (web variant). */
  meta?: string
  body: string
  /** Regenerating: the body becomes skeleton bars and actions are disabled. */
  loading?: boolean
  /** The AI is writing the answer: shimmer in place of the subject and the body, no tone row, no actions. */
  writing?: boolean
  /** Assistant variant: the tone of the draft; the caller rewrites the body when it changes. */
  tone?: { label: string; groupLabel: string; value: string; options: readonly { value: string; label: string }[]; onChange: (value: string) => void }
  /** The draft failed: a callout with Retry replaces the body. */
  error?: { message: string; retryLabel: string; onRetry: () => void }
  variant?: 'assistant' | 'web'
  actions: ReactNode
}

/** The widths of the five bars shown while the draft is being written. */
const WRITING_BARS = ['38%', '96%', '88%', '92%', '54%'] as const

function DraftCard({ badge, heading, meta, body, loading, writing, tone, error, variant = 'assistant', actions }: DraftCardProps) {
  const web = variant === 'web'
  return (
    <Box fadeIn aria-busy={writing || undefined} borderWidth={1} borderStyle="solid" borderColor={tokens['border.default']} borderRadius={10} backgroundColor={tokens['surface.panel']} overflowX="hidden" overflowY="hidden">
      <Box display="flex" alignItems="center" gap={8} paddingVertical={8} paddingHorizontal={12} backgroundColor={tokens['surface.sunken']} borderBottomWidth={1} borderStyle="solid" borderBottomColor={tokens['border.default']}>
        <Text display="inline-flex" alignItems="center" gap={4} font="mono" fontSize={9.5} paddingHorizontal={6} paddingVertical={1} borderRadius={4} backgroundColor={tokens['accent.soft']} color={tokens['accent.ink']}>
          <Icon name="spark" size={9} />
          {badge}
        </Text>
        {writing && <Skeleton height={8} width={140} />}
        {!writing && heading && (
          <Text flexGrow={1} flexShrink={1} flexBasis="0%" minWidth={0} fontSize={12} color={tokens['text.secondary']} overflow="hidden" textOverflow="ellipsis" whiteSpace="nowrap">
            {heading}
          </Text>
        )}
        {!writing && meta && (
          <Text font="mono" fontSize={11} color={tokens['color.ok-ink']}>
            {meta}
          </Text>
        )}
      </Box>
      {!web && !writing && !error && tone && (
        <Box display="flex" alignItems="center" gap={8} paddingTop={8} paddingHorizontal={11}>
          <Text fontSize={12} color={tokens['text.tertiary']}>
            {tone.label}
          </Text>
          <Segmented semantics="radiogroup" size="sm" label={tone.groupLabel} items={tone.options} value={tone.value} onChange={tone.onChange} />
        </Box>
      )}
      <Box paddingTop={web ? 12 : 10} paddingHorizontal={web ? 12 : 13} paddingBottom={12} maxHeight={web ? undefined : 196} scroll>
        {writing ? (
          <Box display="flex" flexDirection="column" gap={9}>
            {WRITING_BARS.map((width) => (
              <Skeleton key={width} height={8} width={width} />
            ))}
          </Box>
        ) : error ? (
          <Callout tone="error" actionLabel={error.retryLabel} onAction={error.onRetry}>
            {error.message}
          </Callout>
        ) : loading ? (
          <Box display="flex" flexDirection="column" gap={8}>
            <Skeleton height={10} width="90%" />
            <Skeleton height={10} width="75%" />
            <Skeleton height={10} width="55%" />
          </Box>
        ) : (
          <Text tag="div" display="block" whiteSpace="pre-wrap" fontSize={web ? 13.5 : 12.5} lineHeightRatio={1.6} color={tokens['text.primary']}>
            {body}
          </Text>
        )}
      </Box>
      {!error && !writing && (
        <Box display="flex" alignItems="center" justifyContent="flex-end" gap={8} paddingVertical={8} paddingHorizontal={12} backgroundColor={web ? tokens['surface.sunken'] : undefined} borderTopWidth={web ? 1 : 0} borderStyle="solid" borderTopColor={tokens['border.default']}>
          {actions}
        </Box>
      )}
    </Box>
  )
}

export { DraftCard }
export type { DraftCardProps }
