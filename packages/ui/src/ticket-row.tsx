import { Skeleton } from './loading'
import type { ReactNode } from 'react'
import { tokens } from '@kairo/tokens'
import { ConfidenceRing } from './confidence-ring'
import { Icon } from './icon'
import { Box, Pressable, Text } from './layout'
import { px } from './lib/units'
import { useMinWidth } from './lib/use-min-width'
import { PriorityGlyph } from './priority-glyph'
import { CategoryChip } from './category-chip'
import { VisuallyHidden } from './lib/visually-hidden'
import { SentimentFace, type Sentiment } from './sentiment-face'

// One ticket in the queue: two or three lines. Line 1 is the priority, the id,
// the subject and the age; line 2 is the sentiment, the sender and the small
// signals; line 3 is optional (a last reply, a similar ticket). The order of
// the signals is fixed and every signal carries a title. The compact variant is
// the only queue row of the public web: priority, subject and age, then the
// category and the confidence. It is a list item, not a control.

type TicketRowFullProps = {
  variant?: 'full'
  /** Mono id, for example KAI-101. */
  code: string
  subject: string
  priority?: string | null
  escalated?: boolean
  /** Mono age, for example "12m". */
  age: string
  sentiment?: Sentiment | null
  sentimentLabel?: string
  sender: string
  /** An unread mention of you in the ticket's notes. */
  mention?: { label: string }
  /** Internal notes on the ticket. */
  notes?: { count: number; label: string }
  /** Compact SLA (a SlaIndicator or a badge). */
  sla?: ReactNode
  messageCount?: { count: number; label: string }
  confidence?: number | null
  confidenceLabel?: string
  /** Classification failed: an alert icon with this title. */
  failedLabel?: string
  /** Third line: the last reply with a follow-up link. */
  footer?: ReactNode
  /** Third line of a ticket with grouped tickets: opens its related history. */
  similar?: { label: string; onPress: () => void }
  /** Ring of the row that J and K are on. */
  keyboardFocus?: boolean
  /** Extra tags after the signals (corrected, group count). */
  extras?: ReactNode
  /** Leading control, for example a selection checkbox. */
  leading?: ReactNode
  selected?: boolean
  /** The row is dimmed (spam). */
  muted?: boolean
  onPress: () => void
  /** Accessible name: "[ID] [subject]". */
  ariaLabel?: string
}

function FullTicketRow({
  code,
  subject,
  priority,
  escalated,
  age,
  sentiment,
  sentimentLabel,
  sender,
  mention,
  notes,
  sla,
  messageCount,
  confidence,
  confidenceLabel = 'Confidence',
  failedLabel,
  footer,
  similar,
  keyboardFocus,
  extras,
  leading,
  selected,
  muted,
  onPress,
  ariaLabel,
}: TicketRowFullProps) {
  const wide = useMinWidth(px(tokens['layout.breakpoint-mobile']))
  const main = (
    <Pressable
      aria-label={ariaLabel ?? `${code} ${subject}`}
      aria-selected={selected}
      onClick={onPress}
      display="flex"
      flexDirection="column"
      gap={5}
      width="100%"
      paddingTop={wide ? 10 : 14}
      paddingBottom={similar ? 0 : wide ? 10 : 14}
      paddingLeft={wide ? 10 : 14}
      paddingRight={wide ? 12 : 14}
      borderRadius={px(tokens['radius.row'])}
      textAlign="left"
    >
      <Box display="flex" alignItems="center" gap={8}>
        {leading}
        {priority && <PriorityGlyph priority={priority} size={12} />}
        {wide && (
          <Text font="mono" fontSize={11} color={tokens['text.tertiary']}>
            {code}
          </Text>
        )}
        <Text flexGrow={1} flexShrink={1} flexBasis="0%" minWidth={0} fontSize={wide ? 13 : 15} fontWeight={500} color={tokens['text.primary']} overflow="hidden" textOverflow="ellipsis" whiteSpace="nowrap">
          {subject}
        </Text>
        {escalated && <Icon name="escalate" size={12} color={tokens['status.escalated']} />}
        <Text font="mono" fontSize={11} color={tokens['text.tertiary']}>
          {age}
        </Text>
      </Box>
      <Box display="flex" alignItems="center" gap={8} paddingLeft={22} minHeight={18}>
        {sentiment && <SentimentFace sentiment={sentiment} variant="emoji" label={sentimentLabel ?? sentiment} />}
        <Text flexGrow={1} flexShrink={1} flexBasis="0%" minWidth={0} fontSize={12} color={tokens['text.secondary']} overflow="hidden" textOverflow="ellipsis" whiteSpace="nowrap">
          {sender}
        </Text>
        {mention && (
          <Box display="flex" alignItems="center" justifyContent="center" width={16} height={16} flexShrink={0} circle backgroundColor={tokens['accent.default']} title={mention.label} aria-label={mention.label} role="img">
            <Text fontSize={10} fontWeight={600} lineHeightRatio={1} color={tokens['text.onAccent']} aria-hidden>
              @
            </Text>
          </Box>
        )}
        {notes && notes.count > 0 && (
          <Text display="inline-flex" alignItems="center" gap={3} font="mono" fontSize={10} paddingHorizontal={5} borderRadius={4} backgroundColor={tokens['notes.background']} color={tokens['notes.label']} title={notes.label}>
            <Icon name="lock" size={9} />
            {notes.count}
          </Text>
        )}
        {sla}
        {messageCount && messageCount.count > 1 && (
          <Text font="mono" fontSize={10} color={tokens['text.tertiary']} title={messageCount.label}>
            {messageCount.count}
          </Text>
        )}
        {failedLabel ? (
          <Icon name="alert" size={12} color={tokens['color.bad-ink']} label={failedLabel} />
        ) : (
          confidence !== undefined && <ConfidenceRing variant="numeric" value={confidence} label={confidenceLabel} />
        )}
        {extras}
      </Box>
      {footer && <Box paddingLeft={22}>{footer}</Box>}
    </Pressable>
  )
  return (
    <Box
      display="flex"
      flexDirection="column"
      width="100%"
      borderRadius={px(tokens['radius.row'])}
      borderWidth={1}
      borderStyle="solid"
      borderColor={selected ? tokens['accent.line'] : 'transparent'}
      backgroundColor={selected ? tokens['accent.soft'] : 'transparent'}
      hoverStyle={selected ? undefined : { backgroundColor: tokens['surface.hover'] }}
      boxShadow={keyboardFocus ? `inset 0 0 0 2px ${tokens['border.focus']}` : undefined}
      opacity={muted ? 0.55 : 1}
    >
      {main}
      {similar && (
        <Box display="flex" paddingTop={5} paddingBottom={wide ? 10 : 14} paddingLeft={wide ? 32 : 36}>
          <Pressable
            type="button"
            onClick={similar.onPress}
            fontSize={11}
            paddingVertical={2}
            paddingHorizontal={8}
            borderRadius={px(tokens['radius.pill'])}
            borderWidth={1}
            borderStyle="dashed"
            borderColor={tokens['border.strong']}
            color={tokens['text.secondary']}
            hoverStyle={{ color: tokens['text.primary'], borderColor: tokens['accent.line'] }}
          >
            {similar.label}
          </Pressable>
        </Box>
      )}
    </Box>
  )
}

type TicketRowCompactProps = {
  variant: 'compact'
  subject: string
  priority: string | null | undefined
  /** Mono age, for example "2m". */
  age?: string
  /** Static category chip: lowercase translated name. */
  category?: { value: string; label: string }
  /** 0 to 1; without a value the row shows a dash. */
  confidence?: number | null
  confidenceLabel?: string
  /** The row enters with a fade (rows that appear as they are classified). */
  entering?: boolean
}

function CompactTicketRow({ subject, priority, age, category, confidence, confidenceLabel = 'Confidence', entering }: TicketRowCompactProps) {
  const level = priority?.toUpperCase()
  return (
    <Box
      tag="li"
      display="flex"
      flexDirection="column"
      gap={6}
      paddingTop={11}
      paddingRight={12}
      paddingBottom={11}
      paddingLeft={10}
      borderRadius={9}
      fadeIn={entering}
    >
      <Box display="flex" alignItems="center" gap={8}>
        <Box aria-hidden display="flex">
          <PriorityGlyph priority={priority} label={false} />
        </Box>
        {level && <VisuallyHidden>{`${level}, `}</VisuallyHidden>}
        <Text flexGrow={1} flexShrink={1} flexBasis="0%" minWidth={0} fontSize={13} fontWeight={500} color={tokens['text.primary']} overflow="hidden" textOverflow="ellipsis" whiteSpace="nowrap">
          {subject}
        </Text>
        {age && (
          <Text font="mono" fontSize={11} color={tokens['text.tertiary']} title={age}>
            {age}
          </Text>
        )}
      </Box>
      <Box display="flex" alignItems="center" justifyContent="space-between" gap={8} paddingLeft={22} minHeight={24}>
        {category ? <CategoryChip scale="category" value={category.value} label={category.label} /> : <Box />}
        <ConfidenceRing variant="numeric" value={confidence} label={confidenceLabel} />
      </Box>
    </Box>
  )
}

type TicketRowProps = TicketRowFullProps | TicketRowCompactProps

function TicketRow(props: TicketRowProps) {
  return props.variant === 'compact' ? <CompactTicketRow {...props} /> : <FullTicketRow {...props} />
}

export { TicketRow }
export type { TicketRowProps, TicketRowFullProps, TicketRowCompactProps }

/** Placeholder of a queue row while the queue loads. */
function TicketRowSkeleton() {
  return (
    <Box display="flex" flexDirection="column" gap={8} borderBottomWidth={1} borderBottomColor={tokens['color.line']} paddingVertical={12} paddingHorizontal={16} borderStyle="solid">
      <Box display="flex" alignItems="center" justifyContent="space-between">
        <Skeleton height={11} width={128} />
        <Skeleton height={11} width={32} />
      </Box>
      <Skeleton height={10} width="100%" />
      <Skeleton height={8} width="75%" />
    </Box>
  )
}

export { TicketRowSkeleton }
