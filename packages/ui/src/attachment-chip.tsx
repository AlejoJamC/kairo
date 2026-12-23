import { tokens } from '@kairo/tokens'
import { Icon, type IconName } from './icon'
import { Box, Pressable, Text } from './layout'
import { px } from './lib/units'

// A file, or a reference added with @, attached to a reply or to a question.

type AttachmentChipProps = {
  name: string
  /** Size ("184 KB") or upload progress ("uploading 62%"); references carry none. */
  detail?: string
  /** Why the file cannot be attached ("over 25 MB"); replaces the detail. */
  error?: string
  /** A clip for files; a reference passes the icon of what it points to. */
  icon?: IconName
  /** While sending: dimmed and without remove. */
  disabled?: boolean
  /** Opens the preview. */
  onOpen?: () => void
  onRemove?: () => void
  /** Accessible name of remove ("Remove invoice.pdf"). */
  removeLabel: string
}

function AttachmentChip({ name, detail, error, icon = 'clip', disabled, onOpen, onRemove, removeLabel }: AttachmentChipProps) {
  const content = (
    <>
      <Icon name={icon} size={11} color={tokens['text.secondary']} />
      <Text minWidth={0} flexShrink={1} overflow="hidden" textOverflow="ellipsis" whiteSpace="nowrap" fontSize={12} color={tokens['text.primary']}>
        {name}
      </Text>
      {(error ?? detail) && (
        <Text role={error ? 'alert' : undefined} font="mono" fontSize={10.5} flexShrink={0} whiteSpace="nowrap" color={error ? tokens['color.bad-ink'] : tokens['text.tertiary']}>
          {error ?? detail}
        </Text>
      )}
    </>
  )
  const inner = { display: 'flex', alignItems: 'center', gap: 6, minWidth: 0, flexShrink: 1 } as const
  return (
    <Box
      display="inline-flex"
      alignItems="center"
      gap={6}
      height={26}
      maxWidth={320}
      paddingLeft={9}
      paddingRight={5}
      borderRadius={px(tokens['radius.pill'])}
      borderWidth={1}
      borderStyle="solid"
      borderColor={error ? tokens['color.bad-line'] : tokens['border.default']}
      backgroundColor={error ? tokens['color.bad-soft'] : tokens['surface.sunken']}
      hoverStyle={onOpen && !error && !disabled ? { backgroundColor: tokens['surface.hover'] } : undefined}
      opacity={disabled ? 0.6 : 1}
    >
      {onOpen && !disabled ? (
        <Pressable type="button" onClick={onOpen} {...inner}>
          {content}
        </Pressable>
      ) : (
        <Box {...inner}>{content}</Box>
      )}
      {onRemove && !disabled && (
        <Pressable
          type="button"
          aria-label={removeLabel}
          onClick={onRemove}
          display="inline-flex"
          alignItems="center"
          justifyContent="center"
          flexShrink={0}
          width={16}
          height={16}
          borderRadius={px(tokens['radius.pill'])}
          color={tokens['text.tertiary']}
          hoverStyle={{ backgroundColor: tokens['surface.hover'] }}
        >
          <Icon name="x" size={10} />
        </Pressable>
      )}
    </Box>
  )
}

export { AttachmentChip }
export type { AttachmentChipProps }
