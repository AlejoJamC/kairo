import type { ReactNode } from 'react'
import { tokens } from '@kairo/tokens'
import { Button, IconButton } from './button'
import { Icon } from './icon'
import { Box, Text } from './layout'
import { useMinWidth } from './lib/use-min-width'
import { Path, Svg } from './lib/svg'

// The public web navigation. TopNav is the sticky bar of the marketing pages;
// AuthHeader carries brand and language only; WizardHeader adds the stepper
// and Exit. Below 980px links collapse into a menu button.

type NavLink = { id: string; label: string; href: string }

type TopNavProps = {
  brand: ReactNode
  links: readonly NavLink[]
  /** id of the current link. */
  current?: string
  /** Language segmented control. */
  language?: ReactNode
  signIn: { label: string; href: string }
  cta: { label: string; onPress: () => void }
  /** Accessible name of the nav landmark. */
  label: string
  /** Mobile menu. */
  menu?: { label: string; open: boolean; onToggle: () => void }
}

function Hamburger() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden>
      <Path d="M4 7h16M4 12h16M4 17h16" />
    </Svg>
  )
}

function TopNav({ brand, links, current, language, signIn, cta, label, menu }: TopNavProps) {
  const wide = useMinWidth(980)
  const collapsed = !wide && Boolean(menu)
  const open = collapsed && menu?.open === true
  return (
    <Box
      tag="nav"
      aria-label={label}
      sticky
      top={0}
      zIndex={40}
      minHeight={60}
      backgroundColor={tokens['surface.page']}
    >
      <Box display="flex" alignItems="center" gap={28} height={60} maxWidth={1200} marginHorizontal="auto" paddingHorizontal={wide ? 32 : 16}>
        {brand}
        <Box display="flex" alignItems="center" gap={4} flexGrow={1}>
          {!collapsed && links.map((link) => (
            <Text
              key={link.id}
              tag="a"
              href={link.href}
              aria-current={link.id === current ? 'page' : undefined}
              paddingVertical={6}
              paddingHorizontal={10}
              borderRadius={6}
              fontSize={15}
              textDecoration="none"
              color={link.id === current ? tokens['text.primary'] : tokens['text.secondary']}
              hoverStyle={{ backgroundColor: tokens['surface.hover'], color: tokens['text.primary'] }}
            >
              {link.label}
            </Text>
          ))}
        </Box>
        <Box display="flex" alignItems="center" gap={10}>
          {!collapsed && language}
          {!collapsed && (
            <Text tag="a" href={signIn.href} fontSize={15} textDecoration="none" color={tokens['text.secondary']} hoverStyle={{ color: tokens['text.primary'] }}>
              {signIn.label}
            </Text>
          )}
          <Button variant="primary" size="web" onPress={cta.onPress}>
            {cta.label}
          </Button>
          {collapsed && menu && (
            <IconButton label={menu.label} size="lg" borderRadius={999} aria-expanded={menu.open} onPress={menu.onToggle}>
              {menu.open ? <Icon name="x" size={18} /> : <Hamburger />}
            </IconButton>
          )}
        </Box>
      </Box>
      {open && (
        <Box display="flex" flexDirection="column" paddingHorizontal={16} paddingBottom={12} borderTopWidth={1} borderStyle="solid" borderTopColor={tokens['border.default']}>
          {links.map((link) => (
            <Text
              key={link.id}
              tag="a"
              href={link.href}
              aria-current={link.id === current ? 'page' : undefined}
              display="flex"
              alignItems="center"
              minHeight={44}
              fontSize={15}
              textDecoration="none"
              color={link.id === current ? tokens['text.primary'] : tokens['text.secondary']}
              onClick={menu?.onToggle}
            >
              {link.label}
            </Text>
          ))}
          <Text tag="a" href={signIn.href} display="flex" alignItems="center" minHeight={44} fontSize={15} textDecoration="none" color={tokens['text.secondary']}>
            {signIn.label}
          </Text>
          {language && <Box paddingTop={8}>{language}</Box>}
        </Box>
      )}
    </Box>
  )
}

type AuthHeaderProps = {
  brand?: ReactNode
  language?: ReactNode
  /** Desktop sign-in window: a 44px drag bar with the system controls slot on the left and the language on the right; no brand. */
  desktop?: { controls: ReactNode }
}

function AuthHeader({ brand, language, desktop }: AuthHeaderProps) {
  if (desktop) {
    return (
      <Box tag="header" dragRegion display="flex" alignItems="center" gap={12} height={44} paddingHorizontal={16} flexShrink={0}>
        {desktop.controls}
        <Box dragRegion flexGrow={1} alignSelf="stretch" />
        {language}
      </Box>
    )
  }
  return (
    <Box tag="header" display="flex" alignItems="center" justifyContent="space-between" height={64} paddingHorizontal={32}>
      {brand}
      {language}
    </Box>
  )
}

type WizardHeaderProps = {
  brand: ReactNode
  stepper: ReactNode
  language?: ReactNode
  /** Without it (the last step) there is nothing left to leave. */
  exit?: { label: string; onPress: () => void }
}

function WizardHeader({ brand, stepper, language, exit }: WizardHeaderProps) {
  const wide = useMinWidth(720)
  return (
    <Box tag="header" display="flex" alignItems="center" gap={16} height={72} paddingHorizontal={wide ? 32 : 16} backgroundColor={tokens['surface.page']}>
      <Box flexGrow={1} flexShrink={1} flexBasis="0%" display="flex">
        {brand}
      </Box>
      {stepper}
      <Box flexGrow={1} flexShrink={1} flexBasis="0%" display="flex" alignItems="center" justifyContent="flex-end" gap={8}>
        {language}
        {exit && (
          <Button variant="ghost" size="web" onPress={exit.onPress}>
            {exit.label}
          </Button>
        )}
      </Box>
    </Box>
  )
}

export { TopNav, AuthHeader, WizardHeader }
export type { TopNavProps, AuthHeaderProps, WizardHeaderProps, NavLink }
