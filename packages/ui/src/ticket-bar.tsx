import type { ReactNode } from 'react'
import { tokens } from '@kairo/tokens'
import { Badge } from './badge'
import { Button, IconButton } from './button'
import { Icon } from './icon'
import { KairoCharacter } from './kairo-character'
import { Box, Pressable, Text } from './layout'
import { VisuallyHidden } from './lib/visually-hidden'
import { px } from './lib/units'
import { useElementWidth } from './lib/use-element-width'
import { useMinWidth } from './lib/use-min-width'
import { useWindowChrome } from './window-chrome'

// Top bar of the ticket: where the agent is, the position in the queue and the
// ticket status. Single line; the view and the position give way first.

/** Below this pane width the view and the position hide. */
const PATH_FROM = 500
/** Below this pane width the notes badge hides too. */
const NOTES_FROM = 400

/** The ticket list is hidden or in a drawer: the view name shows it again. */
type ListHidden = {
  showLabel: string
  shortcut: string
  keyshortcuts: string
  controls?: string
  onShow: () => void
}

/** Superpowers is hidden or in a drawer: the bar shows it. */
type SuperpowersHidden = {
  /** "Superpowers". */
  showLabel: string
  shortcut: string
  keyshortcuts: string
  controls?: string
  onShow: () => void
}

type TicketBarProps = {
  /** Name of the current view ("Triage"). */
  queueName: string
  /** Ticket id ("KAI-106"). */
  ticketId: string
  /** Position in the visible list; hidden when there is none. */
  position?: { index: number; total: number }
  /** The ticket has internal notes: team badge that opens the Notes tab. */
  notes?: { count: number; label: string; ariaLabel: string; onOpen: () => void }
  /** The ticket is escalated: the escalated pill, which opens the Escalate tab. */
  escalated?: { label: string; onOpen: () => void }
  /** status-chip with its menu, or the static read-only chip. */
  status?: ReactNode
  listHidden?: ListHidden
  superpowersHidden?: SuperpowersHidden
  /** Narrow screens: returns to the queue. */
  back?: { label: string; onBack: () => void }
  onPrevious?: () => void
  onNext?: () => void
  /** Previous on the first row and Next on the last row are disabled. */
  hasPrevious?: boolean
  hasNext?: boolean
  labels: {
    /** Accessible name of the breadcrumb ("Path"). */
    path: string
    /** "Ticket 1 of 6". */
    position: string
    previous: string
    next: string
  }
}

function TicketBar({ queueName, ticketId, position, notes, escalated, status, listHidden, superpowersHidden, back, onPrevious, onNext, hasPrevious = true, hasNext = true, labels }: TicketBarProps) {
  const macosWindow = useWindowChrome()
  const wide = useMinWidth(px(tokens['layout.breakpoint-mobile']))
  const [measure, width] = useElementWidth()
  const roomForPath = wide && (width === null || width > PATH_FROM)
  const roomForNotes = wide && (width === null || width > NOTES_FROM)
  const tight = width !== null && width <= NOTES_FROM
  return (
    <Box
      tag="header"
      ref={measure as never}
      dragRegion={macosWindow}
      display="flex"
      alignItems="center"
      gap={wide ? (tight ? 4 : 8) : 2}
      height={wide ? px(tokens['size.ticketbar']) : 56}
      flexShrink={0}
      paddingLeft={wide ? (tight ? 6 : 20) : 4}
      paddingRight={wide ? (tight ? 14 : 10) : 4}
      borderBottomWidth={1}
      borderStyle="solid"
      borderBottomColor={tokens['border.default']}
      backgroundColor={tokens['surface.panel']}
      position="relative"
      zIndex={tokens['z.sticky']}
      whiteSpace="nowrap"
    >
      {!wide && back && (
        <IconButton label={back.label} size="lg" onPress={back.onBack}>
          <Icon name="back" size={18} color={tokens['text.secondary']} />
        </IconButton>
      )}
      {wide && listHidden && (
        <Pressable
          type="button"
          onClick={listHidden.onShow}
          title={`${listHidden.showLabel} ${listHidden.shortcut}`}
          aria-label={listHidden.showLabel}
          aria-keyshortcuts={listHidden.keyshortcuts}
          aria-controls={listHidden.controls}
          aria-expanded={false}
          display="flex"
          alignItems="center"
          gap={6}
          height={px(tokens['size.control-sm'])}
          paddingHorizontal={8}
          borderRadius={px(tokens['radius.control'])}
          fontSize={12.5}
          color={tokens['text.secondary']}
          hoverStyle={{ backgroundColor: tokens['surface.hover'], color: tokens['text.primary'] }}
        >
          <Icon name="list" size={14} />
          {queueName}
          <Icon name="down" size={11} />
        </Pressable>
      )}
      {/* With only the id left, it keeps its width. */}
      <Box tag="nav" aria-label={labels.path} display="flex" alignItems="center" gap={6} minWidth={0} flexShrink={roomForPath ? 1 : 0}>
        {roomForPath && !listHidden && (
          <>
            <Text fontSize={12.5} color={tokens['text.tertiary']} overflow="hidden" textOverflow="ellipsis" minWidth={0}>
              {queueName}
            </Text>
            <Icon name="right" size={12} color={tokens['text.tertiary']} />
          </>
        )}
        <Text aria-current="page" font="mono" fontSize={12} fontWeight={500} color={tokens['text.primary']} flexShrink={0}>
          {ticketId}
        </Text>
      </Box>
      {position && roomForPath && (
        <Text font="mono" fontSize={11} color={tokens['text.tertiary']} flexShrink={0}>
          <span aria-hidden>
            {position.index} / {position.total}
          </span>
          <VisuallyHidden>{labels.position}</VisuallyHidden>
        </Text>
      )}
      {notes && roomForNotes && (
        <Badge variant="team" alignSelf="center" icon={<Icon name="lock" size={9} />} onPress={notes.onOpen} aria-label={notes.ariaLabel}>
          {notes.label}
        </Badge>
      )}
      {escalated && wide && (
        <Badge variant="escalated" alignSelf="center" icon={<Icon name="arrowUpRight" size={9} color={tokens['escalation.text']} />} onPress={escalated.onOpen}>
          {escalated.label}
        </Badge>
      )}
      <Box dragRegion={macosWindow} flexGrow={1} alignSelf="stretch" />
      {status}
      {wide && (
        <Box display="flex" gap={2}>
          <IconButton label={labels.previous} shortcut="K" disabled={!hasPrevious} onPress={onPrevious}>
            <Icon name="up" size={14} color={tokens['text.tertiary']} />
          </IconButton>
          <IconButton label={labels.next} shortcut="J" disabled={!hasNext} onPress={onNext}>
            <Icon name="down" size={14} color={tokens['text.tertiary']} />
          </IconButton>
        </Box>
      )}
      {superpowersHidden && (
        <Button
          icon={<KairoCharacter size={18} />}
          title={`${superpowersHidden.showLabel} ${superpowersHidden.shortcut}`}
          aria-keyshortcuts={superpowersHidden.keyshortcuts}
          aria-controls={superpowersHidden.controls}
          aria-expanded={false}
          onPress={superpowersHidden.onShow}
        >
          {superpowersHidden.showLabel}
        </Button>
      )}
    </Box>
  )
}

export { TicketBar }
export type { SuperpowersHidden, ListHidden, TicketBarProps }
