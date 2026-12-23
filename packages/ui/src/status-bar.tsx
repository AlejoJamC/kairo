import { useKeyboardCommands } from './lib/keyboard-commands'
import { tokens } from '@kairo/tokens'
import { Kbd } from './kbd'
import { Box, Text } from './layout'
import { px } from './lib/units'

// The fixed bar at the foot of the app, straight on the floor of the dashboard:
// the shortcuts of the current view, the fixed shortcuts and, on the right, the
// connected inbox.

const BAR_HEIGHT = px(tokens['size.statusbar'])

type StatusBarShortcut = { keys: string; label: string }

type StatusBarProps = {
  /** Shortcuts of the current view. Whole shortcuts drop out, last to first, when space is short. */
  shortcuts: readonly StatusBarShortcut[]
  /** Shortcuts that are never cut (⌘K commands, ⌘/ all commands). */
  pinned?: readonly StatusBarShortcut[]
  /** The connected inbox; absent without one. */
  status?: string
  /** Accessible name of the footer. */
  label?: string
  /** No connection to the inbox: red dot and red text. */
  offline?: boolean
}

function Shortcut({ shortcut }: { shortcut: StatusBarShortcut }) {
  return (
    <Box display="flex" alignItems="center" gap={5} flexShrink={0} height={BAR_HEIGHT}>
      <Box display="flex" alignItems="center" gap={3}>
        {shortcut.keys.split(' ').map((key) => (
          <Kbd key={key} alignSelf="center">{key}</Kbd>
        ))}
      </Box>
      <Text fontSize={11.5} lineHeightRatio={1} color={tokens['text.tertiary']} whiteSpace="nowrap">{shortcut.label}</Text>
    </Box>
  )
}

function StatusBar({ shortcuts: viewShortcuts, pinned: fixed = [], status, label, offline }: StatusBarProps) {
  const keyboard = useKeyboardCommands()
  const shortcuts = keyboard ? viewShortcuts : []
  const pinned = keyboard ? fixed : []
  return (
    <Box tag="footer" aria-label={label} display="flex" alignItems="center" flexShrink={0} height={BAR_HEIGHT} paddingHorizontal={16} overflow="hidden">
      {shortcuts.length > 0 && (
        <>
          {/* Wrapped shortcuts fall below the clipped row, so they leave whole and last first. */}
          <Box display="flex" flexWrap="wrap" alignItems="center" columnGap={16} height={BAR_HEIGHT} minWidth={0} overflow="hidden" flexShrink={1}>
            {shortcuts.map((shortcut) => (
              <Shortcut key={shortcut.keys} shortcut={shortcut} />
            ))}
          </Box>
          <Box width={1} height={14} marginHorizontal={12} flexShrink={0} backgroundColor={tokens['border.strong']} aria-hidden />
        </>
      )}
      <Box display="flex" alignItems="center" gap={16} flexShrink={0}>
        {pinned.map((shortcut) => (
          <Shortcut key={shortcut.keys} shortcut={shortcut} />
        ))}
      </Box>
      <Box flexGrow={1} minWidth={16} />
      {status && (
        <Box display="flex" alignItems="center" gap={6} flexShrink={0}>
          <Box width={6} height={6} circle backgroundColor={offline ? tokens['color.bad'] : tokens['color.ok']} aria-hidden />
          <Text font="mono" fontSize={11} color={offline ? tokens['color.bad-ink'] : tokens['text.tertiary']}>
            {status}
          </Text>
        </Box>
      )}
    </Box>
  )
}

export { StatusBar }
export type { StatusBarProps, StatusBarShortcut }
