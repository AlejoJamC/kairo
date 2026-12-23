import type { ReactNode } from 'react'
import { tokens } from '@kairo/tokens'
import { Button } from './button'
import { Callout } from './callout'
import { Chip } from './chip'
import { ConfidenceRing } from './confidence-ring'
import { Icon } from './icon'
import { Box, Pressable, Text } from './layout'
import { px } from './lib/units'
import { useElementWidth } from './lib/use-element-width'
import { Skeleton } from './loading'

// Decisions and evidence: the typed trace of the AI classification, corrected in
// the row itself. It never shows generated reasoning prose. Closed by default,
// so the customer message is read first.

/** Below this width the header keeps only the ring and its value. */
const SUMMARY_FROM = 400

type EvidenceCorrection = {
  /** "Correct". */
  label: string
  cancelLabel: string
  /** "Correct classification". */
  ariaLabel: string
  options: readonly { value: string; label: string }[]
  /** The row is showing its options. */
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Saves at once. */
  onChoose: (value: string) => void
  /** The correction was not saved. */
  failed?: { message: string; retryLabel: string; onRetry: () => void }
}

type EvidenceRow = {
  id: string
  key: string
  value: string
  sub?: string
  /** The row is the routing decision (accent arrow instead of a check). */
  routing?: boolean
  /** Confidence of this decision, 0 to 1. */
  confidence?: number | null
  /** Left out in read-only mode. */
  correct?: EvidenceCorrection
  /** Other actions of this decision (for example Accept and Reject). */
  actions?: ReactNode
}

type EvidencePanelProps = {
  title: string
  /** Confidence of the whole classification; undefined hides the ring. */
  confidence?: number | null
  confidenceLabel: string
  /** "To review", "Confirmed by you", "Approved by the AI"; "Classifying…" while loading. */
  summary?: string
  rows: readonly EvidenceRow[]
  /** One or two sentences under the rows. */
  explanation?: string
  /** Said when there is no trace. */
  emptyText?: string
  expanded: boolean
  onToggle: () => void
  loading?: boolean
  error?: { message: string; retryLabel: string; onRetry: () => void }
}

function Row({ row, confidenceLabel }: { row: EvidenceRow; confidenceLabel: string }) {
  const correct = row.correct
  return (
    <Box display="flex" alignItems="center" gap={8} minHeight={32}>
      <Box width={18} flexShrink={0} display="flex" aria-hidden>
        <Icon name={row.routing ? 'right' : 'check'} size={14} color={row.routing ? tokens['accent.default'] : tokens['color.ok']} />
      </Box>
      <Text width={96} flexShrink={0} fontSize={12.5} color={tokens['text.tertiary']}>
        {row.key}
      </Text>
      {correct?.open ? (
        <Box role="group" aria-label={correct.ariaLabel} display="flex" flexWrap="wrap" gap={5} flexGrow={1} flexShrink={1} flexBasis="0%" minWidth={0} paddingVertical={4}>
          {correct.options.map((option) => (
            <Chip key={option.value} selected={option.label === row.value} onPress={() => correct.onChoose(option.value)}>
              {option.label}
            </Chip>
          ))}
        </Box>
      ) : (
        <Box display="flex" alignItems="center" gap={8} flexGrow={1} flexShrink={1} flexBasis="0%" minWidth={0}>
          <Text fontSize={12.5} color={tokens['text.primary']} flexShrink={0}>
            {row.value}
          </Text>
          {typeof row.confidence === 'number' && <ConfidenceRing value={row.confidence} variant="numeric" label={confidenceLabel} size={14} />}
          {row.sub && (
            <Text fontSize={12} color={tokens['text.tertiary']} minWidth={0} overflow="hidden" textOverflow="ellipsis" whiteSpace="nowrap">
              {row.sub}
            </Text>
          )}
        </Box>
      )}
      <Box display="flex" alignItems="center" justifyContent="flex-end" gap={6} flexShrink={0}>
        {correct?.failed && (
          <>
            <Text role="alert" fontSize={12} color={tokens['color.bad-ink']}>
              {correct.failed.message}
            </Text>
            <Button variant="link" size="xs" onPress={correct.failed.onRetry}>
              {correct.failed.retryLabel}
            </Button>
          </>
        )}
        {correct && (
          <Button variant="ghost" size="xs" aria-label={correct.ariaLabel} onPress={() => correct.onOpenChange(!correct.open)}>
            {correct.open ? correct.cancelLabel : correct.label}
          </Button>
        )}
        {row.actions}
      </Box>
    </Box>
  )
}

function EvidencePanel({ title, confidence, confidenceLabel, summary, rows, explanation, emptyText, expanded, onToggle, loading, error }: EvidencePanelProps) {
  const [measure, width] = useElementWidth()
  const narrow = width !== null && width < SUMMARY_FROM
  return (
    <Box ref={measure as never} borderRadius={px(tokens['radius.card'])} backgroundColor={tokens['surface.sunken']}>
      <Pressable type="button" aria-expanded={expanded} onClick={onToggle} display="flex" alignItems="center" gap={10} width="100%" paddingVertical={10} paddingHorizontal={14} borderRadius={px(tokens['radius.card'])} textAlign="left">
        <Box display="flex" aria-hidden transform={expanded ? 'rotate(90deg)' : undefined}>
          <Icon name="right" size={12} color={tokens['text.tertiary']} />
        </Box>
        <Text fontSize={13} fontWeight={500} color={tokens['text.primary']}>
          {title}
        </Text>
        <Box display="flex" alignItems="center" justifyContent="flex-end" gap={8} flexGrow={1} flexShrink={1} flexBasis="0%" minWidth={0}>
          {confidence !== undefined && !loading && <ConfidenceRing value={confidence} label={confidenceLabel} size={14} showValue />}
          {summary && !narrow && (
            <Text fontSize={12} color={tokens['text.secondary']} overflow="hidden" textOverflow="ellipsis" whiteSpace="nowrap">
              {summary}
            </Text>
          )}
        </Box>
      </Pressable>
      {expanded && (
        <Box paddingTop={6} paddingHorizontal={14} paddingBottom={10} borderTopWidth={1} borderStyle="solid" borderTopColor={tokens['border.default']}>
          {error ? (
            <Callout tone="error" actionLabel={error.retryLabel} onAction={error.onRetry}>
              {error.message}
            </Callout>
          ) : loading ? (
            <Box display="flex" flexDirection="column" gap={10} paddingVertical={8}>
              {[0, 1, 2, 3, 4].map((index) => (
                <Skeleton key={index} height={10} width="40%" />
              ))}
            </Box>
          ) : rows.length === 0 && emptyText ? (
            <Text display="block" fontSize={12.5} color={tokens['text.tertiary']} paddingVertical={4}>
              {emptyText}
            </Text>
          ) : (
            <>
              {rows.map((row) => (
                <Row key={row.id} row={row} confidenceLabel={confidenceLabel} />
              ))}
              {explanation && (
                <Text tag="p" display="block" margin={0} marginTop={8} fontSize={12.5} lineHeightRatio={1.5} color={tokens['text.secondary']}>
                  {explanation}
                </Text>
              )}
            </>
          )}
        </Box>
      )}
    </Box>
  )
}

export { EvidencePanel }
export type { EvidencePanelProps, EvidenceRow, EvidenceCorrection }
