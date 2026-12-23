import type { ReactNode } from 'react'
import { tokens } from '@kairo/tokens'
import { IconButton } from './button'
import { Icon } from './icon'
import { Box, Pressable, Text } from './layout'
import { px } from './lib/units'
import { Skeleton } from './loading'

// Bar of the Assistant tab, between the tabs and the conversation: it says
// which context Kairo answers with and opens the conversations of the ticket.

type AssistantHeaderProps = {
  /** "Context". */
  contextLabel: string
  /** The ticket and how many sources are on: "ACM-12 · 4 sources". */
  summary: string
  open?: boolean
  /** Opens and closes the context sources. Without it the context is only named. */
  onOpenChange?: (open: boolean) => void
  /** Id of the context sources this opens. */
  controlsId?: string
  historyLabel: string
  /** What previous conversations show is not designed: without a handler the button is not offered. */
  onHistory?: () => void
  newLabel: string
  onNew?: () => void
  /** conversation-list with its own trigger, in place of the plain history button. */
  history?: ReactNode
  /** No ticket open: the three controls are off. */
  disabled?: boolean
  /** The sources are loading: a bar in place of the summary. */
  loading?: boolean
}

const CONTEXT = {
  display: 'flex',
  alignItems: 'center',
  gap: 7,
  flexShrink: 1,
  minWidth: 0,
  height: 28,
  paddingHorizontal: 8,
  borderRadius: px(tokens['radius.control']),
  fontSize: 12.5,
} as const

function AssistantHeader({ contextLabel, summary, open = false, onOpenChange, controlsId, historyLabel, onHistory, newLabel, onNew, history, disabled, loading }: AssistantHeaderProps) {
  const text = (
    <>
      <Text color={tokens['text.primary']}>{contextLabel}</Text>
      {loading ? (
        <Skeleton width={120} height={10} />
      ) : (
        <Text flexShrink={1} minWidth={0} font="mono" fontSize={11} color={tokens['text.tertiary']} overflow="hidden" textOverflow="ellipsis" whiteSpace="nowrap">
          {summary}
        </Text>
      )}
    </>
  )
  return (
    <Box display="flex" alignItems="center" gap={4} height={44} flexShrink={0} paddingLeft={12} paddingRight={10} borderBottomWidth={1} borderStyle="solid" borderBottomColor={tokens['border.default']}>
      {onOpenChange ? (
        <Pressable
          type="button"
          aria-expanded={open}
          disabled={disabled}
          opacity={disabled ? 0.6 : 1}
          aria-controls={controlsId}
          onClick={() => onOpenChange(!open)}
          {...CONTEXT}
          hoverStyle={{ backgroundColor: tokens['surface.hover'] }}
        >
          {text}
          <Text display="inline-flex" transform={open ? 'rotate(180deg)' : 'none'} transition="transform .15s">
            <Icon name="down" size={11} color={tokens['text.tertiary']} />
          </Text>
        </Pressable>
      ) : (
        <Box {...CONTEXT}>{text}</Box>
      )}
      <Box flexGrow={1} />
      {history ?? (onHistory && (
        <IconButton label={historyLabel} title={historyLabel} disabled={disabled} onPress={onHistory}>
          <Icon name="conversations" size={15} />
        </IconButton>
      ))}
      {onNew && (
        <IconButton label={newLabel} title={newLabel} disabled={disabled} onPress={onNew}>
          <Icon name="plus" size={15} />
        </IconButton>
      )}
    </Box>
  )
}

export { AssistantHeader }
export type { AssistantHeaderProps }
