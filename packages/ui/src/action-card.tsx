import { tokens } from '@kairo/tokens'
import { Button } from './button'
import { Icon, type IconName } from './icon'
import { Box, Text } from './layout'
import { px } from './lib/units'

// An action Kairo prepares in another system for the agent to review and
// confirm. Kairo executes nothing on its own: both buttons are the agent's.

type ActionRow = {
  id: string
  key: string
  value: string
  /** Technical values (amounts, order numbers) are set in mono. */
  mono?: boolean
  /** The policy check: the value says it in text, with its condition. */
  policy?: { condition: string }
}

type ActionCardProps = {
  /** The action, "Stripe refund"; also the name of the region. */
  name: string
  /** "pending". */
  status: string
  icon?: IconName
  rows: readonly ActionRow[]
  /** What gets recorded when the action is confirmed. */
  note: string
  discardLabel: string
  onDiscard: () => void
  /** The confirmation names the action: "Confirm refund". */
  confirmLabel: string
  onConfirm: () => void
}

function ActionCard({ name, status, icon = 'card', rows, note, discardLabel, onDiscard, confirmLabel, onConfirm }: ActionCardProps) {
  return (
    <Box
      tag="section"
      aria-label={name}
      overflow="hidden"
      backgroundColor={tokens['surface.panel']}
      borderWidth={1}
      borderStyle="solid"
      borderColor={tokens['border.default']}
      borderRadius={px(tokens['radius.card'])}
    >
      <Box display="flex" alignItems="center" gap={8} paddingVertical={10} paddingHorizontal={12}>
        <Box width={22} height={22} borderRadius={6} flexShrink={0} display="flex" alignItems="center" justifyContent="center" backgroundColor={tokens['surface.hover']}>
          <Icon name={icon} size={12} color={tokens['text.secondary']} />
        </Box>
        <Text flexGrow={1} flexShrink={1} flexBasis="0%" fontSize={13} fontWeight={600} color={tokens['text.primary']}>
          {name}
        </Text>
        <Text font="mono" fontSize={10.5} color={tokens['text.tertiary']}>
          {status}
        </Text>
      </Box>
      <Box tag="dl" margin={0} paddingHorizontal={12}>
        {rows.map((row) => (
          <Box
            key={row.id}
            display="flex"
            alignItems="center"
            gap={8}
            minHeight={30}
            borderTopWidth={1}
            borderStyle="solid"
            borderTopColor={tokens['border.default']}
          >
            <Text tag="dt" display="block" width={72} flexShrink={0} fontSize={12.5} color={tokens['text.tertiary']}>
              {row.key}
            </Text>
            <Box tag="dd" margin={0} display="flex" alignItems="center" gap={6} flexGrow={1} flexShrink={1} flexBasis="0%" minWidth={0}>
              {row.policy && <Icon name="check" size={12} color={tokens['color.ok']} />}
              <Text font={row.mono ? 'mono' : undefined} fontSize={row.mono ? 12 : 12.5} color={tokens['text.primary']}>
                {row.value}
              </Text>
              {row.policy && (
                <Text font="mono" fontSize={10.5} color={tokens['text.tertiary']}>
                  {row.policy.condition}
                </Text>
              )}
            </Box>
          </Box>
        ))}
      </Box>
      <Box
        display="flex"
        flexDirection="column"
        gap={10}
        paddingTop={10}
        paddingHorizontal={12}
        paddingBottom={12}
        borderTopWidth={1}
        borderStyle="solid"
        borderTopColor={tokens['border.default']}
        backgroundColor={tokens['surface.sunken']}
      >
        <Text fontSize={12} lineHeight={17.4} color={tokens['text.tertiary']}>
          {note}
        </Text>
        <Box display="flex" alignItems="center" justifyContent="space-between" gap={6}>
          <Button size="sm" onPress={onDiscard}>
            {discardLabel}
          </Button>
          <Button variant="primary" size="sm" onPress={onConfirm}>
            {confirmLabel}
          </Button>
        </Box>
      </Box>
    </Box>
  )
}

export { ActionCard }
export type { ActionCardProps, ActionRow }
