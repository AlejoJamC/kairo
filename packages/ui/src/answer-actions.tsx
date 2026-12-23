import { tokens } from '@kairo/tokens'
import { IconButton } from './button'
import { FilterPill, FilterPillGroup } from './filter-pill'
import { Icon, type IconName } from './icon'
import { Box, Text } from './layout'
import { px } from './lib/units'
import { useMinWidth } from './lib/use-min-width'

// Foot of a finished answer: copy it, say whether it helped, ask for it again.
// An action is drawn only when the caller handles it.

type AnswerRating = 'up' | 'down'

type AnswerActionsProps = {
  onCopy?: () => void
  rating?: AnswerRating | null
  /** A second press on the same answer removes the rating (null). */
  onRate?: (rating: AnswerRating | null) => void
  onRegenerate?: () => void
  /** Another question is being answered. */
  regenerateDisabled?: boolean
  /** "2 sources". */
  sources?: string
  reasons?: readonly { id: string; label: string }[]
  reason?: string | null
  onReason?: (id: string) => void
  labels: { copy: string; helpful: string; notHelpful: string; regenerate: string; whatWentWrong: string }
}

function AnswerActions({ onCopy, rating = null, onRate, onRegenerate, regenerateDisabled, sources, reasons, reason, onReason, labels }: AnswerActionsProps) {
  const wide = useMinWidth(px(tokens['layout.breakpoint-mobile']))
  const size = wide ? undefined : 36

  const action = (label: string, icon: IconName, onPress: () => void, pressed?: boolean, disabled?: boolean) => (
    <IconButton
      label={label}
      size="sm"
      width={size}
      height={size}
      disabled={disabled}
      opacity={disabled ? 0.6 : 1}
      backgroundColor={pressed ? tokens['accent.soft'] : undefined}
      {...(pressed === undefined ? null : ({ 'aria-pressed': pressed } as object))}
      onPress={onPress}
    >
      <Icon name={icon} size={13} color={pressed ? tokens['accent.ink'] : tokens['text.tertiary']} />
    </IconButton>
  )

  return (
    <Box display="flex" flexDirection="column" gap={8}>
      <Box display="flex" alignItems="center" gap={2} marginLeft={-6}>
        {onCopy && action(labels.copy, 'copy', onCopy)}
        {onRate && action(labels.helpful, 'thumbsUp', () => onRate(rating === 'up' ? null : 'up'), rating === 'up')}
        {onRate && action(labels.notHelpful, 'thumbsDown', () => onRate(rating === 'down' ? null : 'down'), rating === 'down')}
        {onRegenerate && action(labels.regenerate, 'regenerate', onRegenerate, undefined, regenerateDisabled)}
        {sources && (
          <Text marginLeft="auto" font="mono" fontSize={10.5} color={tokens['text.tertiary']}>
            {sources}
          </Text>
        )}
      </Box>
      {rating === 'down' && reasons && onReason && (
        <Box display="flex" flexDirection="column" gap={8} padding={12} borderRadius={px(tokens['radius.card'])} backgroundColor={tokens['surface.sunken']}>
          <Text fontSize={12.5} color={tokens['text.primary']}>
            {labels.whatWentWrong}
          </Text>
          <FilterPillGroup label={labels.whatWentWrong} semantics="group">
            {reasons.map((entry) => (
              <FilterPill key={entry.id} active={reason === entry.id} onPress={() => onReason(entry.id)}>
                {entry.label}
              </FilterPill>
            ))}
          </FilterPillGroup>
        </Box>
      )}
    </Box>
  )
}

export { AnswerActions }
export type { AnswerActionsProps, AnswerRating }
