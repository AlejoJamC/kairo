import { useEffect, useId, useRef, type ReactNode } from 'react'
import { tokens } from '@kairo/tokens'
import { Avatar } from './avatar'
import { Button, IconButton } from './button'
import { Icon } from './icon'
import { Box, Text } from './layout'
import { Skeleton } from './loading'
import { Resizer } from './resizer'
import { useEscape } from './lib/overlay'
import { useMinWidth } from './lib/use-min-width'
import { px } from './lib/units'

// Side record of what was opened on a page: the container. Beside the page on a
// wide screen, a drawer on a narrower one and a sheet on a phone.

type DetailPanelProps = {
  /** Accessible name ("Details of Acme"). */
  label: string
  title: string
  /** One mono fact under the title. */
  fact?: string
  /** Mono line above the title (a ticket number). */
  over?: string
  /** For an account or a person: the soft avatar of the header. */
  avatar?: { name: string; seed: string }
  /** Under the title: a button to the account, a state. */
  headerExtra?: ReactNode
  onHide: () => void
  hideLabel: string
  /** Width beside the page, in pixels, between 320 and 520. */
  width: number
  onWidthChange: (width: number) => void
  onWidthCommit?: (width: number) => void
  resizeLabel: string
  loading?: boolean
  error?: { message: string; retryLabel: string; onRetry: () => void }
  /** The sections. */
  children?: ReactNode
}

function CloseOnEscape({ onClose }: { onClose: () => void }) {
  useEscape(onClose)
  return null
}

function DetailPanel({ label, title, fact, over, avatar, headerExtra, onHide, hideLabel, width, onWidthChange, onWidthCommit, resizeLabel, loading, error, children }: DetailPanelProps) {
  const beside = useMinWidth(px(tokens['layout.breakpoint-wide']))
  const mid = useMinWidth(px(tokens['layout.breakpoint']))
  const phone = !useMinWidth(px(tokens['layout.breakpoint-mobile']))
  const titleId = useId()
  const ref = useRef<HTMLElement | null>(null)
  const min = px(tokens['layout.context-min'])
  const max = px(tokens['layout.context-max'])

  // Hiding it hands the focus back to what opened it, when the focus was inside.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    const node = ref.current as unknown as HTMLElement | null
    return () => {
      if (node?.contains(document.activeElement)) opener?.focus?.()
    }
  }, [])

  const position = phone
    ? { position: 'fixed' as const, top: 56, right: 0, bottom: 0, left: 0, zIndex: tokens['z.drawer'] + 2 }
    : beside
      ? { position: 'relative' as const, width, flexShrink: 0 }
      : { position: 'fixed' as const, top: 8, right: 8, bottom: 8, width: px(tokens['layout.context']), zIndex: tokens['z.drawer'] }
  const radius = px(tokens['radius.frame'])
  const sheet = px(tokens['radius.sheet'])

  return (
    <>
      {!beside && <CloseOnEscape onClose={onHide} />}
      {!beside && (phone || !mid) && (
        <Box fixed top={0} right={0} bottom={0} left={0} zIndex={phone ? tokens['z.drawer'] + 1 : tokens['z.drawer'] - 1} backgroundColor={tokens['color.scrim']} onClick={onHide} aria-hidden />
      )}
      <Box
        ref={ref as never}
        tag="aside"
        aria-label={label}
        aria-busy={loading || undefined}
        display="flex"
        flexDirection="column"
        minHeight={0}
        overflow="hidden"
        backgroundColor={tokens['surface.panel']}
        borderTopLeftRadius={phone ? sheet : radius}
        borderTopRightRadius={phone ? sheet : radius}
        borderBottomLeftRadius={phone ? 0 : radius}
        borderBottomRightRadius={phone ? 0 : radius}
        boxShadow={beside ? undefined : tokens['shadow.pop']}
        {...position}
      >
        {beside && (
          <Box position="absolute" top={0} bottom={0} left={0} display="flex" zIndex={1}>
            <Resizer label={resizeLabel} value={width} min={min} max={max} invert onValueChange={onWidthChange} onCommit={onWidthCommit} onReset={() => onWidthChange(px(tokens['layout.context']))} />
          </Box>
        )}
        <Box display="flex" flexDirection="column" gap={18} flexGrow={1} minHeight={0} overflowY="auto" paddingTop={20} paddingHorizontal={18} paddingBottom={28}>
          <Box display="flex" alignItems="flex-start" gap={12}>
            {avatar && !loading && <Avatar name={avatar.name} seed={avatar.seed} size={38} soft />}
            <Box flexGrow={1} flexShrink={1} flexBasis="0%" minWidth={0}>
              {loading ? (
                <Box display="flex" flexDirection="column" gap={8}>
                  <Skeleton width="70%" height={16} />
                  <Skeleton width="45%" height={11} />
                </Box>
              ) : (
                <>
                  {over && <Text display="block" font="mono" fontSize={11.5} color={tokens['text.tertiary']}>{over}</Text>}
                  <Text id={titleId} tag="h2" display="block" margin={0} tabIndex={-1} fontSize={16} fontWeight={600} lineHeightRatio={1.35} color={tokens['text.primary']}>
                    {title}
                  </Text>
                  {fact && <Text display="block" font="mono" fontSize={11.5} color={tokens['text.tertiary']} wordBreak="break-word">{fact}</Text>}
                </>
              )}
              {headerExtra && !loading && (
                <Box display="flex" flexWrap="wrap" alignItems="center" columnGap={12} rowGap={8} marginTop={8}>
                  {headerExtra}
                </Box>
              )}
            </Box>
            <IconButton label={hideLabel} width={phone ? 44 : 32} height={phone ? 44 : 32} onPress={onHide}>
              <Icon name="panelRight" size={16} color={tokens['text.tertiary']} />
            </IconButton>
          </Box>
          {error ? (
            <Box role="alert" display="flex" flexDirection="column" alignItems="flex-start" gap={10}>
              <Text fontSize={13} color={tokens['color.bad-ink']}>{error.message}</Text>
              <Button variant="secondary" onPress={error.onRetry}>{error.retryLabel}</Button>
            </Box>
          ) : loading ? (
            <Box display="flex" flexDirection="column" gap={14}>
              <Skeleton width="100%" height={11} />
              <Skeleton width="80%" height={11} />
              <Skeleton width="90%" height={11} />
            </Box>
          ) : (
            children
          )}
        </Box>
      </Box>
    </>
  )
}

/** A block of the record: its header and what goes under it. */
function DetailSection({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Box tag="section">
      <Text tag="h3" display="block" margin={0} paddingBottom={4} font="mono" fontSize={10.5} fontWeight={400} letterSpacing={0.63} textTransform="uppercase" color={tokens['text.tertiary']}>
        {label}
      </Text>
      {children}
    </Box>
  )
}

export { DetailPanel, DetailSection }
export type { DetailPanelProps }
