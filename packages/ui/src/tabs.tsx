import { createContext, useContext, type ReactNode } from 'react'
import { tokens } from '@kairo/tokens'
import { Box, Pressable, Text } from './layout'
import { useElementWidth } from './lib/use-element-width'
import { useMinWidth } from './lib/use-min-width'
import { px } from './lib/units'
import { useWindowChrome } from './window-chrome'
import { TabStrip } from './tab-strip'

// Underlined tabs that switch the panels of the right pane. Their shape follows
// the width of that pane: icons with the name of the active one below 460px,
// names without icons from 460px, and icon over name on a phone. They never
// scroll.

/** From this pane width the names replace the icons. */
const NAMES_FROM = 460

type TabShape = 'icons' | 'names' | 'stacked'

const Shape = createContext<TabShape>('icons')

type TabsProps = {
  /** Accessible name of the tab list. */
  label: string
  children: ReactNode
  /** Control at the end of the row ("Hide Superpowers"). */
  action?: ReactNode
}

function Tabs({ label, children, action }: TabsProps) {
  const macosWindow = useWindowChrome()
  const wide = useMinWidth(px(tokens['layout.breakpoint-mobile']))
  const [measure, width] = useElementWidth()
  const shape: TabShape = !wide ? 'stacked' : width !== null && width >= NAMES_FROM ? 'names' : 'icons'
  return (
    <Shape.Provider value={shape}>
      <Box ref={measure as never} dragRegion={macosWindow} display="flex" alignItems="flex-end" flexShrink={0} borderBottomWidth={1} borderStyle="solid" borderBottomColor={tokens['border.default']}>
        <Box flexGrow={1} flexShrink={1} flexBasis="0%" minWidth={0}>
          <TabStrip drag={macosWindow}>
            <Box
              dragRegion={macosWindow}
              role="tablist"
              aria-label={label}
              display="flex"
              alignItems="center"
              gap={shape === 'names' ? 16 : shape === 'icons' ? 2 : 0}
              paddingTop={shape === 'stacked' ? 10 : 7}
              paddingHorizontal={shape === 'names' ? 16 : shape === 'icons' ? 12 : 6}
            >
              {children}
            </Box>
          </TabStrip>
        </Box>
        {action && (
          <Box display="flex" alignItems="center" alignSelf="center" flexShrink={0} paddingRight={10}>
            {action}
          </Box>
        )}
      </Box>
    </Shape.Provider>
  )
}

type TabProps = {
  selected: boolean
  onPress: () => void
  children: string
  icon?: ReactNode
  disabled?: boolean
  /** Unread or total count, shown in mono. */
  count?: number
  /** Count is a badge for unread items. */
  unread?: boolean
  /** The count in words, part of the accessible name ("1 unread mention"). */
  countLabel?: string
  /** The count could not be loaded: shows a dash. */
  countError?: boolean
  controls?: string
  /** Key that selects the tab, shown in its title ("⌘2"). */
  shortcut?: string
  /** Same key for assistive technology ("Meta+2"). */
  keyshortcuts?: string
}

function Tab({ selected, onPress, children, icon, disabled, count, unread, countLabel, countError, controls, shortcut, keyshortcuts }: TabProps) {
  const shape = useContext(Shape)
  const stacked = shape === 'stacked'
  const showIcon = shape !== 'names' && !!icon
  const showName = shape !== 'icons' || selected || !icon
  // On a narrow pane the badge of an inactive tab sits on the corner of its icon.
  const corner = shape === 'icons' && !selected && unread

  const counter = countError ? (
    <Text font="mono" fontSize={11} color={tokens['text.tertiary']}>
      —
    </Text>
  ) : count === undefined ? null : unread ? (
    <Text
      minWidth={15}
      height={15}
      paddingHorizontal={4}
      borderRadius={px(tokens['radius.pill'])}
      backgroundColor={tokens['mentions.badgeBackground']}
      color={tokens['mentions.badgeText']}
      font="mono"
      fontSize={9.5}
      fontWeight={600}
      display="flex"
      alignItems="center"
      justifyContent="center"
      {...(corner ? { position: 'absolute' as const, top: 3, left: 20, boxShadow: `0 0 0 2px ${tokens['surface.panel']}` } : null)}
    >
      {count}
    </Text>
  ) : (
    <Text font="mono" fontSize={11} color={tokens['text.tertiary']}>
      {count}
    </Text>
  )

  return (
    <Pressable
      role="tab"
      aria-label={countLabel ? `${children}, ${countLabel}` : children}
      aria-selected={selected}
      aria-disabled={disabled || undefined}
      aria-controls={controls}
      aria-keyshortcuts={keyshortcuts}
      title={shortcut ? `${children} ${shortcut}` : undefined}
      disabled={disabled}
      onClick={() => !disabled && onPress()}
      position="relative"
      display="flex"
      flexDirection={stacked ? 'column' : 'row'}
      alignItems="center"
      justifyContent="center"
      gap={stacked ? 3 : 7}
      flexGrow={stacked ? 1 : 0}
      flexShrink={stacked ? 1 : 0}
      flexBasis={stacked ? '0%' : 'auto'}
      height={stacked ? 52 : px(tokens['size.tab'])}
      minWidth={shape === 'icons' ? 34 : 0}
      paddingHorizontal={shape === 'icons' ? 5 : 0}
      fontSize={stacked ? 10.5 : 13}
      fontWeight={500}
      color={selected ? tokens['text.primary'] : tokens['text.tertiary']}
      hoverStyle={disabled ? undefined : { color: tokens['text.primary'] }}
      borderBottomWidth={2}
      borderStyle="solid"
      borderBottomColor={selected ? tokens['accent.default'] : 'transparent'}
      marginBottom={-1}
      opacity={disabled ? 0.6 : 1}
      cursor={disabled ? 'default' : 'pointer'}
      whiteSpace="nowrap"
    >
      {showIcon && (
        <Box display="flex" aria-hidden>
          {icon}
        </Box>
      )}
      {showName && children}
      {counter}
    </Pressable>
  )
}

export { Tabs, Tab }
export type { TabsProps, TabProps }
