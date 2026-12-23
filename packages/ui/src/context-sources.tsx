import { tokens } from '@kairo/tokens'
import { Button } from './button'
import { Icon } from './icon'
import { Box, Text } from './layout'
import { px } from './lib/units'
import { useMinWidth } from './lib/use-min-width'
import { Switch } from './switch'

// What Kairo reads to answer on this ticket, with one switch per source. It
// unfolds below the assistant header, outside the conversation scroll.

type ContextSource = {
  id: string
  /** "Ticket thread". Also the accessible name of its switch. */
  name: string
  /** "ACM-12 · 3 messages". */
  detail: string
  on: boolean
  /** Team-only source (internal notes): set apart, and explained while it is on. */
  internal?: boolean
  /** No content ("nothing published yet"): off and cannot be turned on. */
  empty?: boolean
  /** This source could not be read; the others still answer. */
  failed?: { message: string; retryLabel: string; onRetry: () => void }
}

type ContextSourcesProps = {
  /** Id the header's aria-controls points to. */
  id: string
  /** "What Kairo reads to answer on this ticket." */
  help: string
  sources: readonly ContextSource[]
  onToggle: (id: string, on: boolean) => void
  /** Shown while an internal source is on. */
  internalNotice: string
  /** The switches are off while Kairo answers or on a read-only ticket; says why. */
  disabledReason?: string
}

function ContextSources({ id, help, sources, onToggle, internalNotice, disabledReason }: ContextSourcesProps) {
  const internalOn = sources.some((source) => source.internal && source.on)
  const wide = useMinWidth(px(tokens['layout.breakpoint-mobile']))
  return (
    <Box
      id={id}
      display="flex"
      flexDirection="column"
      gap={10}
      paddingTop={12}
      paddingHorizontal={14}
      paddingBottom={14}
      backgroundColor={tokens['surface.sunken']}
      borderBottomWidth={1}
      borderStyle="solid"
      borderBottomColor={tokens['border.default']}
    >
      <Text fontSize={12} lineHeight={17.4} color={tokens['text.tertiary']}>
        {disabledReason ?? help}
      </Text>
      <Box overflow="hidden" backgroundColor={tokens['surface.panel']} borderWidth={1} borderStyle="solid" borderColor={tokens['border.default']} borderRadius={px(tokens['radius.input'])}>
        {sources.map((source, index) => (
          <Box
            key={source.id}
            display="flex"
            alignItems="center"
            gap={10}
            minHeight={wide ? undefined : px(tokens['size.nav'])}
            paddingVertical={9}
            paddingHorizontal={12}
            borderTopWidth={index ? 1 : 0}
            borderStyle="solid"
            borderTopColor={tokens['border.default']}
            backgroundColor={source.internal ? tokens['notes.background'] : 'transparent'}
          >
            <Box display="flex" flexDirection="column" flexGrow={1} flexShrink={1} flexBasis="0%" minWidth={0}>
              <Text fontSize={12.5} fontWeight={500} color={source.internal ? tokens['color.note-ink'] : tokens['text.primary']}>
                {source.name}
              </Text>
              {source.failed ? (
                <Box role="alert" display="flex" alignItems="center" gap={6}>
                  <Text font="mono" fontSize={10.5} color={tokens['color.bad-ink']}>
                    {source.failed.message}
                  </Text>
                  <Button variant="link" size="xs" onPress={source.failed.onRetry}>
                    {source.failed.retryLabel}
                  </Button>
                </Box>
              ) : (
                <Text font="mono" fontSize={10.5} color={tokens['text.tertiary']} overflow="hidden" textOverflow="ellipsis" whiteSpace="nowrap">
                  {source.detail}
                </Text>
              )}
            </Box>
            <Switch label={source.name} checked={source.on && !source.empty} disabled={!!disabledReason || source.empty} onCheckedChange={(on) => onToggle(source.id, on)} />
          </Box>
        ))}
      </Box>
      {internalOn && (
        <Box display="flex" alignItems="flex-start" gap={8} paddingVertical={10} paddingHorizontal={12} borderRadius={px(tokens['radius.row'])} borderWidth={1} borderStyle="solid" borderColor={tokens['notes.border']} backgroundColor={tokens['notes.background']}>
          <Icon name="lock" size={13} color={tokens['notes.label']} />
          <Text flexGrow={1} flexShrink={1} flexBasis="0%" fontSize={12} lineHeight={17.4} color={tokens['color.note-ink']}>
            {internalNotice}
          </Text>
        </Box>
      )}
    </Box>
  )
}

export { ContextSources }
export type { ContextSource, ContextSourcesProps }
