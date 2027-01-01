import { tokens } from '@kairo/tokens'
import { Button } from './button'
import { ConfidenceRing } from './confidence-ring'
import { KairoCharacter } from './kairo-character'
import { KairoMark } from './kairo-mark'
import { Box, Text } from './layout'
import { px } from './lib/units'
import { useMinWidth } from './lib/use-min-width'
import { PriorityGlyph } from './priority-glyph'
import { ClosingButton } from './section'

// A moment worth marking, in the ticket pane: a blue field with the character,
// one sentence and one action. Never with open work on screen nor with bad news.

type MomentTicket = {
  priority?: string | null
  code: string
  subject: string
  /** "Billing · urgent". */
  meta?: string
  confidence?: number | null
  confidenceLabel: string
}

type MomentProps = {
  /** clear: the inbox is empty. first: the first entry after connecting. use: the first use of a page. */
  variant?: 'clear' | 'first' | 'use'
  title: string
  /** Part of the title drawn on a white pill. */
  highlight?: string
  text: string
  /** The single action; absent when there is nothing to go to. */
  actionLabel?: string
  onAction?: () => void
  /** Below 720px, the way back to the list ("See the whole queue"). */
  list?: { label: string; onPress: () => void }
  /** First entry only: the first ticket found. */
  ticket?: MomentTicket
}

function Title({ title, highlight }: { title: string; highlight?: string }) {
  const at = highlight ? title.indexOf(highlight) : -1
  if (!highlight || at < 0) return <>{title}</>
  return (
    <>
      {title.slice(0, at)}
      <Text inlineBlock lineHeightRatio={1} paddingTop="0.14em" paddingHorizontal="0.34em" paddingBottom="0.22em" borderRadius={px(tokens['radius.pill'])} backgroundColor={tokens['text.onAccent']} color={tokens['accent.default']} whiteSpace="nowrap">
        {highlight}
      </Text>
      {title.slice(at + highlight.length)}
    </>
  )
}

function Moment({ variant = 'clear', title, highlight, text, actionLabel, onAction, list, ticket }: MomentProps) {
  const roomy = useMinWidth(px(tokens['layout.breakpoint-wide']))
  const wide = useMinWidth(px(tokens['layout.breakpoint-mobile']))
  const first = variant === 'first'
  const use = variant === 'use'
  const size = first ? (wide ? (roomy ? 56 : 44) : 36) : wide ? 36 : 29
  return (
    <Box
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      flexGrow={1}
      flexShrink={1}
      flexBasis="0%"
      minWidth={0}
      gap={20}
      paddingVertical={wide ? 40 : 28}
      paddingHorizontal={wide ? 32 : 20}
      backgroundColor={tokens[use ? 'app.frame' : 'field.blue']}
      minHeight={use ? 440 : 0}
      borderRadius={use ? px(tokens['radius.frame']) : 0}
      color={tokens['text.onAccent']}
      overflowY="auto"
    >
      {use ? <KairoMark size={110} /> : <KairoCharacter limbs size={wide ? 168 : 148} />}
      <Text tag="h2" display="block" margin={0} fontSize={size} fontWeight={600} lineHeightRatio={1.16} letterSpacing={-0.042 * size} maxWidth={first ? Math.round(9.5 * size) : undefined} textAlign="center">
        <Title title={title} highlight={highlight} />
      </Text>
      <Text tag="p" display="block" margin={0} fontSize={15} lineHeightRatio={1.55} maxWidth={420} textAlign="center">
        {text}
      </Text>
      {first && ticket && (
        <Box width="100%" maxWidth={400} display="flex" flexDirection="column" gap={8} paddingVertical={12} paddingHorizontal={14} borderRadius={px(tokens['radius.dialog'])} backgroundColor={tokens['surface.panel']} color={tokens['text.primary']} boxShadow={tokens['shadow.pop']} textAlign="left">
          <Box display="flex" alignItems="center" gap={8}>
            {ticket.priority && <PriorityGlyph priority={ticket.priority} size={12} />}
            <Text font="mono" fontSize={11} color={tokens['text.tertiary']}>
              {ticket.code}
            </Text>
            <Text flexGrow={1} flexShrink={1} flexBasis="0%" minWidth={0} fontSize={13} fontWeight={500} overflow="hidden" textOverflow="ellipsis" whiteSpace="nowrap">
              {ticket.subject}
            </Text>
          </Box>
          <Box display="flex" alignItems="center" justifyContent="space-between" gap={8}>
            <Text fontSize={12} color={tokens['text.secondary']}>
              {ticket.meta}
            </Text>
            <ConfidenceRing variant="numeric" value={ticket.confidence} label={ticket.confidenceLabel} />
          </Box>
        </Box>
      )}
      {actionLabel &&
        onAction &&
        (first ? (
          <ClosingButton compact onPress={onAction}>
            {actionLabel}
          </ClosingButton>
        ) : (
          <Button variant="white" size="web" onPress={onAction}>
            {actionLabel}
          </Button>
        ))}
      {!wide && list && (
        <Button variant="clear" onPress={list.onPress}>
          {list.label}
        </Button>
      )}
    </Box>
  )
}

export { Moment }
export type { MomentProps, MomentTicket }
