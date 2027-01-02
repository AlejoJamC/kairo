import { tokens } from '@kairo/tokens'
import { Button, IconButton } from './button'
import { Icon } from './icon'
import { Box, Text } from './layout'
import { PlainTextarea } from './plain'

type EditableDraftProps = {
  badge: string
  source: string
  regenerateLabel: string
  onRegenerate: () => void
  dismissLabel: string
  onDismiss: () => void
  value: string
  onChange: (value: string) => void
  /** Runs on Cmd or Ctrl + Enter; omitted while keyboard commands are off. */
  onSubmit?: () => void
}

/** A draft proposed by the AI that the person edits in place before sending. */
function EditableDraft({ badge, source, regenerateLabel, onRegenerate, dismissLabel, onDismiss, value, onChange, onSubmit }: EditableDraftProps) {
  return (
    <Box marginBottom={10} borderWidth={1} borderColor="var(--kairo-color-accent-line)" borderRadius={10} overflow="hidden" backgroundColor={tokens['color.accent-soft']} borderStyle="solid">
      <Box display="flex" alignItems="center" justifyContent="space-between" paddingTop={7} paddingHorizontal={10} paddingBottom={6} borderBottomWidth={1} borderBottomColor="var(--kairo-color-accent-line)" borderStyle="solid">
        <Box display="flex" alignItems="center" gap={8}>
          <Text fontSize={10} fontWeight={700} paddingVertical={2} paddingHorizontal={7} borderRadius={999} backgroundColor={tokens['color.accent']} color={tokens['text.onAccent']} letterSpacing={0.5}>
            ✦ {badge}
          </Text>
          <Text fontSize={11} color={tokens['color.faint']}>
            {source}
          </Text>
        </Box>
        <Box display="flex" alignItems="center" gap={4}>
          <Button variant="link" size="sm" icon={<Icon name="refresh" size={10} color="var(--kairo-color-accent-ink)" />} onPress={onRegenerate}>
            {regenerateLabel}
          </Button>
          <IconButton label={dismissLabel} onPress={onDismiss}>
            <Icon name="x" size={13} color="var(--kairo-color-faint)" />
          </IconButton>
        </Box>
      </Box>
      <PlainTextarea value={value} onChange={(event) => onChange(event.target.value)} onKeyDown={(event) => {
          if (onSubmit && (event.metaKey || event.ctrlKey) && event.key === 'Enter') { event.preventDefault(); onSubmit() }
        }} width="100%" rows={4} resize="none" borderWidth={0} backgroundColor="transparent" paddingVertical={10} paddingHorizontal={12} fontSize={13} lineHeight={20.8} color={tokens['color.text']} outlineWidth={0} />
    </Box>
  )
}

export { EditableDraft }
