import { useContext } from 'react'
import { tokens } from '@kairo/tokens'
import { Badge } from './badge'
import { Icon, type IconName } from './icon'
import { Box, Pressable, Text } from './layout'
import { SettingsNavRow } from './lib/settings-nav-row'
import { px } from './lib/units'

// Navigation entry. On the sidebar (a blue rail) collapsed it is a square with
// the icon and the count under it; expanded, a row with the name and the count.
// In the Settings sub-navigation it is a 32px row without a count.

/** White veil of a hovered destination on the blue rail. */
const HOVER_ON_FIELD = `color-mix(in srgb, ${tokens['text.onAccent']} 16%, transparent)`

type NavItemProps = {
  icon?: IconName
  label: string
  /** Absent when a wrapping trigger injects the press. */
  onPress?: () => void
  active?: boolean
  /** Sidebar (default), a section of a sidebar module, or the settings sub-navigation. */
  variant?: 'sidebar' | 'section' | 'settings'
  /** Needed by the sidebar and the settings entries. */
  /** Sidebar collapsed to the rail: the name moves to the accessible name. */
  collapsed?: boolean
  /** The 36px size of the secondary destinations. */
  small?: boolean
  count?: number
  /** The count in words, for the accessible name ("9 tickets"). */
  countLabel?: string
  /** The count failed to load: shows a dash. */
  countError?: boolean
  /** Handlers a wrapping Tooltip injects. */
  onMouseEnter?: () => void
  onMouseLeave?: () => void
  onFocus?: () => void
  onBlur?: () => void
  'aria-describedby'?: string
  /** A module: things to attend to, on a yellow badge. Not a count of tickets. */
  alert?: number
  /** The alert in words ("6 errors"). */
  alertLabel?: string
  /** A module: whether its sections are showing. */
  expanded?: boolean
}

function NavItem({ icon, label, onPress, active, variant = 'sidebar', collapsed, small, count, countLabel, countError, alert, alertLabel, expanded, onMouseEnter, onMouseLeave, onFocus, onBlur, ...aria }: NavItemProps) {
  const settings = variant === 'settings'
  const row = useContext(SettingsNavRow)
  const counted = countError || count !== undefined
  const countText = countError ? '—' : count !== undefined && count > 99 ? '99+' : count
  const handlers = { onMouseEnter, onMouseLeave, onFocus, onBlur }

  if (variant === 'section') {
    return (
      <Pressable
        {...aria}
        {...handlers}
        aria-current={active ? 'page' : undefined}
        onClick={onPress}
        display="block"
        width="100%"
        flexShrink={0}
        minHeight={32}
        paddingLeft={41}
        paddingRight={13}
        borderRadius={px(tokens['radius.card'])}
        textAlign="left"
        fontSize={13}
        fontWeight={active ? 500 : 400}
        color={active ? tokens['accent.default'] : tokens['app.frameText']}
        backgroundColor={active ? tokens['text.onAccent'] : 'transparent'}
        hoverStyle={active ? undefined : { backgroundColor: tokens['app.frameHover'], color: tokens['text.onAccent'] }}
        focusVisibleStyle={{ outlineColor: active ? tokens['accent.default'] : tokens['text.onAccent'], outlineWidth: 2, outlineStyle: 'solid', outlineOffset: -3 }}
        cursor="pointer"
      >
        {label}
      </Pressable>
    )
  }

  if (settings) {
    return (
      <Pressable
        {...aria}
        {...handlers}
        aria-current={active ? 'page' : undefined}
        onClick={onPress}
        display="flex"
        width={row ? undefined : '100%'}
        flexShrink={0}
        alignItems="center"
        gap={10}
        height={32}
        paddingHorizontal={row ? 14 : 10}
        borderRadius={row ? 999 : px(tokens['radius.control'])}
        textAlign="left"
        fontSize={13}
        fontWeight={active ? 500 : 400}
        color={active ? tokens['text.primary'] : tokens['text.secondary']}
        backgroundColor={active ? tokens['surface.hover'] : 'transparent'}
        hoverStyle={active ? undefined : { backgroundColor: tokens['surface.hover'], color: tokens['text.primary'] }}
        cursor="pointer"
      >
        {icon && <Icon name={icon} size={15} />}
        <Text flexGrow={1} flexShrink={1} flexBasis="0%" whiteSpace="nowrap">
          {label}
        </Text>
      </Pressable>
    )
  }

  const height = collapsed ? (small ? 36 : px(tokens['size.nav'])) : 36
  return (
    <Pressable
      {...handlers}
      aria-label={countLabel ? `${label}, ${countLabel}` : alert && alertLabel ? `${label}, ${alertLabel}` : label}
      aria-current={active && expanded === undefined ? 'page' : undefined}
      aria-expanded={expanded}
      onClick={onPress}
      {...(aria as object)}
      {...(alert ? { position: 'relative' as const } : null)}
      display="flex"
      flexDirection={collapsed ? 'column' : 'row'}
      alignItems="center"
      justifyContent={collapsed ? 'center' : 'flex-start'}
      gap={collapsed ? 2 : 12}
      width={collapsed ? px(tokens['size.nav']) : '100%'}
      height={height}
      paddingHorizontal={collapsed ? 0 : 13}
      borderRadius={px(tokens['radius.dialog'])}
      textAlign="left"
      color={active ? tokens['accent.default'] : tokens['text.onAccent']}
      backgroundColor={active ? tokens['text.onAccent'] : 'transparent'}
      hoverStyle={active ? undefined : { backgroundColor: HOVER_ON_FIELD }}
      focusVisibleStyle={{ outlineColor: active ? tokens['accent.default'] : tokens['text.onAccent'], outlineWidth: 2, outlineStyle: 'solid', outlineOffset: -3 }}
      cursor="pointer"
    >
      {/* Said outright: the spark would otherwise paint itself accent and vanish on the blue rail. */}
      {icon && <Icon name={icon} size={16} color={active ? tokens['accent.default'] : tokens['text.onAccent']} />}
      {!collapsed && (
        <Text flexGrow={1} flexShrink={1} flexBasis="0%" minWidth={0} fontSize={13.5} fontWeight={500} overflow="hidden" textOverflow="ellipsis" whiteSpace="nowrap">
          {label}
        </Text>
      )}
      {counted && (
        <Box display="flex" aria-hidden>
          <Text font="mono" fontSize={collapsed ? 10 : 12} fontWeight={500} lineHeightRatio={1}>
            {countText}
          </Text>
        </Box>
      )}
      {!!alert && (
        <Badge
          variant="alert"
          aria-hidden
          {...(collapsed
            ? { position: 'absolute' as const, top: 3, right: 2, height: 16, minWidth: 16, paddingHorizontal: 4, boxShadow: `0 0 0 2px ${tokens['app.frame']}` }
            : { minWidth: 20, paddingHorizontal: 5, alignSelf: 'center' as const })}
        >
          {alert}
        </Badge>
      )}
    </Pressable>
  )
}

export { NavItem, HOVER_ON_FIELD }
export type { NavItemProps }
