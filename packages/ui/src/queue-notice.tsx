import type { ReactNode } from 'react'
import { tokens } from '@kairo/tokens'
import { Button, IconButton } from './button'
import { Icon } from './icon'
import { Box, Text } from './layout'
import { px } from './lib/units'
import { useMinWidth } from './lib/use-min-width'

// One line at the top of the queue list, below the filters. One at a time.

type QueueNoticeProps = {
  /** group: a suggestion about two tickets. bad: a disconnected channel or a failed grouping. */
  tone?: 'group' | 'bad'
  children: ReactNode
  actionLabel?: string
  onAction?: () => void
  actionDisabled?: boolean
  /** While the action runs: the label it shows ("Grouping…"). */
  busyLabel?: string
  busy?: boolean
  /** Without it the notice cannot be dismissed. */
  onDismiss?: () => void
  dismissLabel?: string
}

function QueueNotice({ tone = 'group', children, actionLabel, onAction, actionDisabled, busy, busyLabel, onDismiss, dismissLabel }: QueueNoticeProps) {
  const wide = useMinWidth(px(tokens['layout.breakpoint-mobile']))
  const bad = tone === 'bad'
  return (
    <Box
      role={bad ? 'alert' : 'status'}
      aria-busy={busy || undefined}
      display="flex"
      flexShrink={0}
      alignItems={bad ? 'flex-start' : 'center'}
      gap={10}
      marginHorizontal={12}
      marginBottom={8}
      paddingVertical={bad ? 10 : 7}
      paddingLeft={12}
      paddingRight={bad ? 12 : 6}
      borderRadius={px(tokens['radius.card'])}
      backgroundColor={bad ? tokens['color.bad-soft'] : tokens['accent.soft']}
    >
      <Box aria-hidden display="flex" marginTop={bad ? 2 : 0}>
        <Icon name={bad ? 'alertCircle' : 'link'} size={14} color={bad ? tokens['color.bad-ink'] : tokens['accent.ink']} />
      </Box>
      <Text flexGrow={1} flexShrink={1} flexBasis="0%" minWidth={0} fontSize={12.5} lineHeightRatio={1.4} color={tokens['text.primary']}>
        {children}
      </Text>
      {actionLabel && (
        <Button variant="link" size="sm" disabled={actionDisabled} loading={busy} loadingLabel={busyLabel} onPress={onAction}>
          {actionLabel}
        </Button>
      )}
      {onDismiss && dismissLabel && (
        <IconButton label={dismissLabel} size={wide ? 'sm' : undefined} width={wide ? undefined : 36} height={wide ? undefined : 36} onPress={onDismiss}>
          <Icon name="x" size={12} color={tokens['text.tertiary']} />
        </IconButton>
      )}
    </Box>
  )
}

export { QueueNotice }
export type { QueueNoticeProps }
