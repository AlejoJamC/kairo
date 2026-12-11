import { useState, type ReactNode } from 'react'
import { tokens } from '@kairo/tokens'
import { px } from './lib/units'
import { IconButton } from './button'
import { AssistantMark } from './assistant-turn'
import { Icon } from './icon'
import { Box, Pressable, Text } from './layout'

// Summary Kairo prepares when the ticket opens. Full before there is
// conversation; once there is, it collapses to one row at the top and opens in
// place. The body is rich text: a paragraph and bullets with their citations.

type TicketBriefProps = {
  /** Collapsed (`.pin`) once there is conversation. */
  collapsed?: boolean
  /** "Ticket summary". */
  title: string
  /** When it was made, for example "on open · 09:42". */
  madeAt: string
  regenerateLabel: string
  onRegenerate?: () => void
  /** The summary: a paragraph and bullets, as rich text. */
  children: ReactNode
  /** Collapsed: "Summary". */
  summaryLabel?: string
  /** Collapsed: the essentials in one line. */
  essentials?: string
  /** Collapsed: the title of the row, "Show the full summary". */
  showLabel?: string
  /** Collapsed: controlled open state. */
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

function Full({ title, madeAt, regenerateLabel, onRegenerate, children }: Pick<TicketBriefProps, 'title' | 'madeAt' | 'regenerateLabel' | 'onRegenerate' | 'children'>) {
  return (
    <Box display="flex" gap={9}>
      <AssistantMark size={24} />
      <Box flexGrow={1} flexShrink={1} flexBasis="0%" minWidth={0} display="flex" flexDirection="column" gap={10} paddingTop={2}>
        <Box display="flex" alignItems="center" gap={8} minHeight={20}>
          <Text fontSize={13} fontWeight={600} color={tokens['text.primary']}>
            {title}
          </Text>
          <Text font="mono" fontSize={10.5} color={tokens['text.tertiary']}>
            {madeAt}
          </Text>
          <Box flexGrow={1} />
          {onRegenerate && (
            <IconButton label={regenerateLabel} size="sm" onPress={onRegenerate}>
              <Icon name="refresh" size={13} />
            </IconButton>
          )}
        </Box>
        {children}
      </Box>
    </Box>
  )
}

function TicketBrief({ collapsed, open, onOpenChange, summaryLabel, essentials, showLabel, ...full }: TicketBriefProps) {
  const [manual, setManual] = useState(false)
  if (!collapsed) return <Full {...full} />
  const expanded = open ?? manual
  const toggle = () => {
    onOpenChange?.(!expanded)
    if (open === undefined) setManual(!expanded)
  }
  return (
    <Box display="flex" flexDirection="column" gap={10}>
      <Pressable
        type="button"
        aria-expanded={expanded}
        title={showLabel}
        onClick={toggle}
        display="flex"
        alignItems="center"
        gap={8}
        width="100%"
        height={36}
        paddingHorizontal={10}
        borderRadius={px(tokens['radius.field'])}
        borderWidth={1}
        borderStyle="solid"
        borderColor={tokens['border.default']}
        backgroundColor={tokens['surface.sunken']}
        fontSize={12.5}
        color={tokens['text.secondary']}
        textAlign="left"
        hoverStyle={{ borderColor: tokens['border.strong'], color: tokens['text.primary'] }}
      >
        <Icon name="spark" size={11} color={tokens['accent.default']} fill={tokens['accent.default']} />
        <Text fontWeight={500} color={tokens['text.primary']}>
          {summaryLabel}
        </Text>
        <Text flexGrow={1} flexShrink={1} flexBasis="0%" minWidth={0} lineClamp={1}>
          {essentials}
        </Text>
        <Text transform={expanded ? 'rotate(180deg)' : 'none'} transition="transform .15s" display="inline-flex">
          <Icon name="down" size={11} color={tokens['text.tertiary']} />
        </Text>
      </Pressable>
      {expanded && <Full {...full} />}
    </Box>
  )
}

export { TicketBrief }
export type { TicketBriefProps }
