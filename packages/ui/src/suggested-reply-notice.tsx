import { tokens } from '@kairo/tokens'
import { Button, IconButton } from './button'
import { Icon } from './icon'
import { Box, Text } from './layout'
import { px } from './lib/units'
import { useMinWidth } from './lib/use-min-width'

// Says that there is already a draft for this ticket. It never sends: the person
// inserts it into the composer and reviews it.

type SuggestedReplyNoticeProps = {
  /** "Kairo has a reply ready." */
  title: string
  /** What the draft is based on ("Based on KB-014"); hidden on narrow screens. */
  source?: string
  insertLabel: string
  onInsert: () => void
  dismissLabel: string
  onDismiss: () => void
}

function SuggestedReplyNotice({ title, source, insertLabel, onInsert, dismissLabel, onDismiss }: SuggestedReplyNoticeProps) {
  const wide = useMinWidth(px(tokens['layout.breakpoint-mobile']))
  return (
    <Box
      role="status"
      display="flex"
      alignItems="center"
      gap={8}
      height={wide ? 36 : 44}
      paddingLeft={12}
      paddingRight={6}
      borderRadius={px(tokens['radius.pill'])}
      backgroundColor={tokens['accent.soft']}
    >
      <Icon name="spark" size={13} color={tokens['accent.default']} />
      <Text flexGrow={1} flexShrink={1} flexBasis="0%" minWidth={0} overflow="hidden" textOverflow="ellipsis" whiteSpace="nowrap" fontSize={12.5} color={tokens['text.secondary']}>
        <Text fontWeight={500} color={tokens['text.primary']}>
          {title}
        </Text>
        {wide && source ? ` ${source}` : null}
      </Text>
      <Button variant="link" size="sm" onPress={onInsert}>
        {insertLabel}
      </Button>
      <IconButton label={dismissLabel} size="sm" onPress={onDismiss}>
        <Icon name="x" size={12} color={tokens['text.tertiary']} />
      </IconButton>
    </Box>
  )
}

export { SuggestedReplyNotice }
export type { SuggestedReplyNoticeProps }
