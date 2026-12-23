import { tokens } from '@kairo/tokens'
import { Avatar } from './avatar'
import { Button } from './button'
import { Box, Text } from './layout'
import { px } from './lib/units'
import { Skeleton } from './loading'

// Who has an escalated ticket, whether they saw it and why it was escalated.
// Takes the place of the escalation form.

type EscalationStatusProps = {
  loading?: boolean
  /** Who holds it; left out while that is unknown. */
  holder?: {
    label: string
    name: string
    email?: string | null
    /** "Seen at 09:14" or "Not seen yet". */
    seen: string
  }
  /** The reason is internal. */
  reason?: string | null
  addContextLabel?: string
  onAddContext?: () => void
  removeLabel?: string
  onRemove?: () => void
  removing?: boolean
  /** On a resolved ticket: why there are no actions. */
  readOnlyNotice?: string
}

function EscalationStatus({ loading, holder, reason, addContextLabel, onAddContext, removeLabel, onRemove, removing, readOnlyNotice }: EscalationStatusProps) {
  if (loading) {
    return (
      <Box display="flex" gap={10} alignItems="center" aria-busy>
        <Skeleton width={32} height={32} borderRadius={px(tokens['radius.pill'])} />
        <Box display="flex" flexDirection="column" gap={8} flexGrow={1} flexShrink={1} flexBasis="0%">
          <Skeleton height={12} width="55%" />
          <Skeleton height={10} width="35%" />
        </Box>
      </Box>
    )
  }
  return (
    <Box display="flex" flexDirection="column" gap={10}>
      {holder && (
        <Box display="flex" flexDirection="column" gap={8}>
          <Text font="mono" fontSize={10.5} letterSpacing={0.63} textTransform="uppercase" color={tokens['text.tertiary']}>
            {holder.label}
          </Text>
          <Box display="flex" alignItems="center" gap={10}>
            <Avatar size={32} name={holder.name} email={holder.email} />
            <Box display="flex" flexDirection="column" gap={1} minWidth={0}>
              <Text fontSize={13} fontWeight={500} color={tokens['text.primary']}>
                {holder.name}
              </Text>
              <Text fontSize={12} color={tokens['text.tertiary']}>
                {holder.seen}
              </Text>
            </Box>
          </Box>
        </Box>
      )}
      {reason && (
        <Text display="block" fontSize={12.5} lineHeightRatio={1.5} color={tokens['notes.text']} backgroundColor={tokens['notes.background']} paddingVertical={10} paddingHorizontal={12} borderRadius={px(tokens['radius.input'])}>
          {reason}
        </Text>
      )}
      {readOnlyNotice ? (
        <Text fontSize={12.5} color={tokens['text.tertiary']}>
          {readOnlyNotice}
        </Text>
      ) : (
        (onAddContext || onRemove) && (
          <Box display="flex" flexWrap="wrap" gap={8}>
            {onAddContext && addContextLabel && (
              <Button size="sm" onPress={onAddContext}>
                {addContextLabel}
              </Button>
            )}
            {onRemove && removeLabel && (
              <Button size="sm" variant="ghost" loading={removing} onPress={onRemove}>
                {removeLabel}
              </Button>
            )}
          </Box>
        )
      )}
    </Box>
  )
}

export { EscalationStatus }
export type { EscalationStatusProps }
