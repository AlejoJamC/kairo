import { useState, type ReactNode } from 'react'
import { tokens } from '@kairo/tokens'
import { Avatar } from './avatar'
import { Badge } from './badge'
import { Button } from './button'
import { Icon } from './icon'
import { Box, Pressable, Text } from './layout'
import { Skeleton } from './loading'
import { px } from './lib/units'
import { useMinWidth } from './lib/use-min-width'

// The Notes tab: one card per internal note, grouped by day, with the header
// that adds a note and the privacy notice. A card is a button that jumps to the
// note in the thread; without an action it is a fixed sample of one, as in the
// public web.

type NoteCardProps = {
  authorName?: string | null
  authorEmail?: string | null
  /** Identity that picks the avatar color. */
  seed?: string | null
  /** Display name, already resolved ("You" for your own notes). */
  author: string
  /** Mono time of day; the day is in the group title. */
  time?: string
  /** The note body (text with mention marks). */
  children: ReactNode
  /** Unread mention of you. */
  unread?: boolean
  mentionedYouLabel?: string
} & (
  | {
      onPress: () => void
      /** "See in the thread", shown under the body on hover or keyboard focus. */
      hint: string
      /** Accessible name: author, time, excerpt and where it leads. */
      label: string
      badge?: never
    }
  | {
      onPress?: never
      hint?: never
      label?: never
      /** Chip beside the author of a fixed card, for example TEAM ONLY. */
      badge?: ReactNode
    }
)

function NoteCard({ authorName, authorEmail, seed, author, time, children, unread, mentionedYouLabel, hint, label, onPress, badge }: NoteCardProps) {
  const wide = useMinWidth(px(tokens['layout.breakpoint-mobile']))
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const raised = hovered || focused
  const content = (
    <>
      <Avatar name={authorName} email={authorEmail} seed={seed} size={24} />
      <Box tag="span" display="flex" flexDirection="column" gap={3} flexGrow={1} minWidth={0}>
        <Box tag="span" display="flex" alignItems="center" gap={6} minHeight={24} whiteSpace="nowrap">
          <Text fontSize={12.5} fontWeight={600} color={tokens['notes.text']} overflow="hidden" textOverflow="ellipsis" minWidth={0}>
            {author}
          </Text>
          {badge}
          {unread && mentionedYouLabel && (
            <Badge variant="mention" alignSelf="center">
              {mentionedYouLabel}
            </Badge>
          )}
          {time && (
            <Text marginLeft="auto" font="mono" fontSize={11} color={tokens['notes.label']}>
              {time}
            </Text>
          )}
        </Box>
        <Text tag="span" display="block" fontSize={wide ? 13 : 14} lineHeightRatio={1.55} color={tokens['notes.text']}>
          {children}
        </Text>
        {raised && (
          <Box tag="span" display="flex" alignItems="center" gap={5} paddingTop={2} aria-hidden>
            <Icon name="arrow" size={11} color={tokens['notes.label']} />
            <Text fontSize={12} fontWeight={500} color={tokens['notes.label']}>
              {hint}
            </Text>
          </Box>
        )}
      </Box>
    </>
  )
  const card = {
    display: 'flex',
    alignItems: 'flex-start',
    gap: 10,
    width: '100%',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 0,
    borderRadius: px(tokens['radius.card']),
    backgroundColor: tokens['notes.background'],
    boxShadow: unread ? `inset 0 0 0 1.5px ${tokens['accent.default']}` : raised ? `inset 0 0 0 1px ${tokens['notes.border']}` : 'none',
    textAlign: 'left',
    color: tokens['notes.text'],
  } as const
  if (!onPress) return <Box {...card}>{content}</Box>
  return (
    <Pressable
      {...card}
      type="button"
      aria-label={label}
      title={hint}
      onClick={onPress}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    >
      {content}
    </Pressable>
  )
}

type NotesHeaderProps = {
  /** "3 notes on this ticket". */
  title: string
  /** Absent on a resolved ticket. */
  action?: { label: string; shortcut?: string; onPress: () => void }
}

function NotesHeader({ title, action }: NotesHeaderProps) {
  return (
    <Box display="flex" alignItems="center" gap={8}>
      <Text font="mono" fontSize={12} color={tokens['text.tertiary']}>
        {title}
      </Text>
      <Box flexGrow={1} />
      {action && (
        <Button icon={<Icon name="plus" size={12} />} keyHint={action.shortcut} onPress={action.onPress}>
          {action.label}
        </Button>
      )}
    </Box>
  )
}

/** The notes of one day. */
function NotesDay({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Box tag="section" display="flex" flexDirection="column" gap={6}>
      <Text tag="div" role="heading" aria-level={3} display="block" font="mono" fontSize={10.5} letterSpacing={0.63} textTransform="uppercase" color={tokens['text.tertiary']}>
        {title}
      </Text>
      {children}
    </Box>
  )
}

/** Always visible, not a tooltip. */
function NotesFootnote({ children }: { children: string }) {
  return (
    <Box display="flex" alignItems="flex-start" gap={7}>
      <Icon name="lock" size={11} color={tokens['text.tertiary']} marginTop={3} />
      <Text fontSize={12} lineHeightRatio={1.5} color={tokens['text.tertiary']}>
        {children}
      </Text>
    </Box>
  )
}

/** Loading: cards on the note surface with shimmer bars. */
function NotesSkeleton({ label }: { label: string }) {
  return (
    <Box display="flex" flexDirection="column" gap={6} role="status" aria-busy aria-label={label}>
      {(['60%', '72%', '48%'] as const).map((width) => (
        <Box key={width} display="flex" flexDirection="column" gap={8} paddingVertical={10} paddingHorizontal={12} borderRadius={px(tokens['radius.card'])} backgroundColor={tokens['notes.background']}>
          <Box display="flex" alignItems="center" gap={10}>
            <Box width={24} height={24} circle overflow="hidden">
              <Skeleton width={24} height={24} />
            </Box>
            <Skeleton height={11} width={92} />
          </Box>
          <Skeleton height={10} width="96%" />
          <Skeleton height={10} width={width} />
        </Box>
      ))}
    </Box>
  )
}

export { NoteCard, NotesDay, NotesFootnote, NotesHeader, NotesSkeleton }
export type { NoteCardProps, NotesHeaderProps }
