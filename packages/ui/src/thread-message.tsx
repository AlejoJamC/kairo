import type { ReactNode } from 'react'
import { tokens } from '@kairo/tokens'
import { Button } from './button'
import { Box, Text } from './layout'
import { domProps } from './lib/dom-props'
import { px } from './lib/units'
import { useMinWidth } from './lib/use-min-width'
import { Skeleton } from './loading'

// One message in the ticket thread. The customer message reads like an email,
// straight on the background; a team reply and an internal note are bubbles.

type ThreadMessageProps = {
  variant: 'initial' | 'reply' | 'note'
  /** Avatar element, 32px. */
  avatar: ReactNode
  name: string
  /** "sent" or a team-only badge. */
  tag?: ReactNode
  /** Mono meta: the customer address. Hidden on a phone. */
  meta?: string
  /** When it was sent, on the right; the exact date shows on hover. */
  time?: { label: string; iso: string; exact: string }
  /** The body. */
  children?: ReactNode
  /** Shown instead of the body when there is none. */
  missingBody?: string
  loading?: boolean
  /** The message was not delivered. */
  failed?: { message: string; actionLabel: string; onAction: () => void }
  /** Label of a note reached from the Notes tab, which is highlighted ("FROM NOTES"). */
  highlightLabel?: string
}

function ThreadMessage({ variant, avatar, name, tag, meta, time, children, missingBody, loading, failed, highlightLabel }: ThreadMessageProps) {
  const wide = useMinWidth(px(tokens['layout.breakpoint-mobile']))
  const note = variant === 'note'
  const bubbled = variant !== 'initial'
  const empty = !loading && (children === undefined || children === null || children === '')
  const ink = note ? tokens['notes.text'] : tokens['text.primary']

  return (
    <Box tag="article" aria-label={time ? `${name}, ${time.exact}` : name} fadeIn display="flex" gap={10}>
      <Box flexShrink={0}>{avatar}</Box>
      <Box flexGrow={1} flexShrink={1} flexBasis="0%" minWidth={0}>
        <Box display="flex" alignItems="center" flexWrap="wrap" gap={8} marginBottom={6}>
          <Text fontSize={13} fontWeight={600} color={tokens['text.primary']}>
            {name}
          </Text>
          {tag}
          {meta && wide && (
            <Text font="mono" fontSize={11} color={tokens['text.tertiary']}>
              {meta}
            </Text>
          )}
          {highlightLabel && (
            <Text font="mono" fontSize={10.5} fontWeight={600} color={tokens['notes.label']}>
              {highlightLabel}
            </Text>
          )}
          <Box flexGrow={1} />
          {time && (
            <Text tag="time" {...domProps({ dateTime: time.iso })} title={time.exact} font="mono" fontSize={11} color={tokens['text.tertiary']}>
              {time.label}
            </Text>
          )}
        </Box>
        <Box
          {...(bubbled
            ? {
                paddingVertical: 12,
                paddingHorizontal: 14,
                borderRadius: px(tokens['radius.card']),
                borderWidth: 1,
                borderStyle: 'solid' as const,
                borderColor: note ? tokens['notes.border'] : tokens['accent.line'],
                backgroundColor: note ? tokens['notes.background'] : tokens['accent.soft'],
              }
            : null)}
          boxShadow={highlightLabel ? `0 0 0 2px ${tokens['notes.label']}` : undefined}
        >
          {loading ? (
            <Box display="flex" flexDirection="column" gap={8}>
              <Skeleton height={10} width="90%" />
              <Skeleton height={10} width="60%" />
            </Box>
          ) : empty ? (
            <Text fontSize={13} color={tokens['text.tertiary']}>
              {missingBody}
            </Text>
          ) : (
            <Text tag="div" display="block" fontSize={wide ? (bubbled ? 13.5 : 14) : 15} lineHeightRatio={bubbled ? 1.6 : 1.65} color={ink}>
              {children}
            </Text>
          )}
        </Box>
        {failed && (
          <Box role="alert" display="flex" alignItems="center" gap={8} marginTop={6}>
            <Text fontSize={12} color={tokens['color.bad-ink']}>
              {failed.message}
            </Text>
            <Button variant="link" size="xs" onPress={failed.onAction}>
              {failed.actionLabel}
            </Button>
          </Box>
        )}
      </Box>
    </Box>
  )
}

export { ThreadMessage }
export type { ThreadMessageProps }

/** Marks the note the person jumped to from the Notes panel, while the highlight runs. */
function JumpedTag({ children }: { children: string }) {
  return (
    <Text font="mono" fontSize={9.5} color={tokens['color.note']} backgroundColor="color-mix(in srgb, var(--kairo-color-warn) 16%, transparent)" paddingVertical={2} paddingHorizontal={6} borderRadius={3} letterSpacing={0.38}>
      ↳ {children}
    </Text>
  )
}

export { JumpedTag }
