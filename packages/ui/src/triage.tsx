import type { ReactNode } from 'react'
import { tokens } from '@kairo/tokens'
import { Box } from './layout'
import { px } from './lib/units'
import { useEscape } from './lib/overlay'
import { useMinWidth } from './lib/use-min-width'

// The shell of the app and the panes of Triage: the sidebar on the blue field,
// the panes on the gray floor and the status bar below them. The panes narrow,
// become drawers and end as one view at a time as the screen gets smaller.

type AppShellProps = {
  /** Hidden below 720px. */
  sidebar?: ReactNode
  statusBar?: ReactNode
  /** Replaces the sidebar and the status bar below 720px. */
  mobileBar?: ReactNode
  children: ReactNode
}

function AppShell({ sidebar, statusBar, mobileBar, children }: AppShellProps) {
  const wide = useMinWidth(px(tokens['layout.breakpoint-mobile']))
  return (
    <Box display="flex" flexDirection={wide ? 'row' : 'column'} height="100vh" overflow="hidden" backgroundColor={tokens['surface.sidebar']}>
      {wide && sidebar}
      <Box display="flex" flexDirection="column" flexGrow={1} flexShrink={1} flexBasis="0%" minWidth={0} minHeight={0}>
        <Box tag="main" position="relative" display="flex" flexGrow={1} flexShrink={1} flexBasis="0%" minHeight={0} gap={wide ? 8 : 0} paddingTop={wide ? 8 : 0} paddingHorizontal={wide ? 8 : 0}>
          {children}
        </Box>
        {wide && statusBar}
      </Box>
      {!wide && mobileBar}
    </Box>
  )
}

type PaneKind = 'queue' | 'ticket' | 'context' | 'editor' | 'page'

type PaneProps = {
  kind: PaneKind
  /** Accessible name of the landmark. */
  label: string
  id?: string
  /** The agent hid it: the ticket takes its width. */
  hidden?: boolean
  /** Where the pane is a drawer or a sheet: whether it is open. */
  open?: boolean
  onClose?: () => void
  /** Context pane at full width: the width the agent chose. */
  width?: number
  children: ReactNode
}

/** Mounted only while a pane floats, so Escape reaches it then and no other time. */
function CloseOnEscape({ onClose }: { onClose?: () => void }) {
  useEscape(() => onClose?.())
  return null
}

/** Where each pane stops having its own column. */
function useDrawer(kind: PaneKind): { drawer: boolean; narrow: boolean; wide: boolean } {
  const wide = useMinWidth(px(tokens['layout.breakpoint-wide']))
  const mid = useMinWidth(px(tokens['layout.breakpoint']))
  const phone = !useMinWidth(px(tokens['layout.breakpoint-mobile']))
  const drawer = !phone && (((kind === 'context' || kind === 'editor') && !wide) || (kind === 'queue' && !mid))
  return { drawer, narrow: phone, wide }
}

function Pane({ kind, label, id, hidden, open, onClose, width, children }: PaneProps) {
  const { drawer, narrow, wide } = useDrawer(kind)
  const sheet = narrow && kind === 'context'
  // On a phone the editor covers the whole screen.
  const full = narrow && kind === 'editor'
  const floating = drawer || sheet || full
  if (floating ? !open : hidden) return null

  const queueWidth = px(wide ? tokens['layout.queue'] : tokens['layout.queue-narrow'])
  const size =
    full
      ? {}
      : narrow || kind === 'ticket' || kind === 'page'
      ? { flexGrow: 1, flexShrink: 1, flexBasis: '0%' as const }
      : kind === 'queue'
        ? { width: drawer ? px(tokens['layout.queue']) : queueWidth, flexShrink: 0 }
        : kind === 'editor'
          ? { width: px(tokens['layout.editor']), flexShrink: 0 }
          : { width: drawer ? px(tokens['layout.context']) : (width ?? px(tokens['layout.context'])), flexShrink: 0 }
  const position = sheet || full
    ? { position: 'absolute' as const, top: sheet ? 56 : 0, right: 0, bottom: 0, left: 0, zIndex: tokens['z.drawer'] + 2 }
    : drawer
      ? { position: 'absolute' as const, top: 8, bottom: 0, zIndex: tokens['z.drawer'], ...(kind === 'queue' ? { left: 8 } : { right: 8 }) }
      : { position: 'relative' as const }

  return (
    <>
      {floating && <CloseOnEscape onClose={onClose} />}
      {floating && (
        <Box position="absolute" top={0} right={0} bottom={0} left={0} zIndex={sheet ? tokens['z.drawer'] + 1 : tokens['z.drawer'] - 1} backgroundColor={tokens['color.scrim']} onClick={onClose} aria-hidden />
      )}
      <Box
        id={id}
        tag={kind === 'editor' ? 'aside' : 'section'}
        aria-label={label}
        display="flex"
        flexDirection="column"
        minWidth={0}
        minHeight={0}
        overflow="hidden"
        backgroundColor={tokens['surface.panel']}
        borderTopLeftRadius={narrow && !sheet ? 0 : px(tokens['radius.frame'])}
        borderTopRightRadius={narrow && !sheet ? 0 : px(tokens['radius.frame'])}
        borderBottomLeftRadius={narrow ? 0 : px(tokens['radius.frame'])}
        borderBottomRightRadius={narrow ? 0 : px(tokens['radius.frame'])}
        boxShadow={floating ? tokens['shadow.pop'] : undefined}
        {...size}
        {...position}
      >
        {children}
      </Box>
    </>
  )
}

export { AppShell, Pane }
export type { AppShellProps, PaneKind, PaneProps }
