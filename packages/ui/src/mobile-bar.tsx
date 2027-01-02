import { useState, type ReactNode } from 'react'
import { tokens } from '@kairo/tokens'
import { Button } from './button'
import { Icon, type IconName } from './icon'
import type { SidebarLanguage, SidebarModule } from './sidebar'
import { Menu, MenuItem } from './menu'
import { Popover, PopoverContent, PopoverTrigger } from './popover'
import { KairoMark } from './kairo-mark'
import { Box, Pressable, Text } from './layout'
import { useEscape } from './lib/overlay'
import { px } from './lib/units'

// Bottom navigation of the dashboard on narrow screens, in place of the sidebar:
// four destinations and "More", which opens a sheet with the rest.

type MobileEntry = {
  id: string
  icon: IconName
  label: string
  active?: boolean
  onSelect: () => void
}

type MobileBarProps = {
  /** Accessible name of the navigation. */
  label: string
  items?: readonly MobileEntry[]
  /** Replaces the destinations: only the name of the app, the account and the way out. */
  reduced?: { accountName: string; signOutLabel: string; onSignOut: () => void }
  more?: {
    label: string
    items: readonly MobileEntry[]
    /** Unread total, on the "More" destination. */
    unread?: number
    /** Accessible name of the count ("3 unread"). */
    unreadLabel?: string
  }
}

function Destination({ icon, label, active, unread, unreadLabel, onPress, expanded }: { icon: IconName; label: string; active?: boolean; unread?: number; unreadLabel?: string; onPress: () => void; expanded?: boolean }) {
  return (
    <Pressable
      type="button"
      aria-current={active ? 'page' : undefined}
      aria-expanded={expanded}
      onClick={onPress}
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      gap={3}
      height={52}
      flexGrow={1}
      flexShrink={1}
      flexBasis="0%"
      minWidth={0}
      borderRadius={px(tokens['radius.dialog'])}
      color={active ? tokens['accent.ink'] : tokens['text.secondary']}
    >
      <Box position="relative" display="flex" alignItems="center" justifyContent="center" width={48} height={26} borderRadius={px(tokens['radius.pill'])} backgroundColor={active ? tokens['accent.soft'] : undefined}>
        <Icon name={icon} size={20} />
        {!!unread && (
          <Text position="absolute" top={-3} right={6} font="mono" fontSize={10} lineHeightRatio={1} paddingVertical={2} paddingHorizontal={4} borderRadius={px(tokens['radius.pill'])} backgroundColor={tokens['field.yellow']} color={tokens['color.on-field']} aria-label={unreadLabel}>
            {unread}
          </Text>
        )}
      </Box>
      <Text fontSize={11} fontWeight={500} whiteSpace="nowrap">
        {label}
      </Text>
    </Pressable>
  )
}

function Sheet({ label, heading, items, onClose }: { label: string; heading?: string; items: readonly (Omit<MobileEntry, 'icon'> & { icon?: IconName })[]; onClose: () => void }) {
  useEscape(onClose)
  return (
    <>
      <Box fixed top={0} right={0} bottom={0} left={0} zIndex={tokens['z.drawer'] + 1} backgroundColor={tokens['surface.scrim']} onClick={onClose} aria-hidden />
      <Box
        role="dialog"
        aria-label={label}
        fixed
        left={0}
        right={0}
        bottom={0}
        zIndex={tokens['z.drawer'] + 2}
        display="flex"
        flexDirection="column"
        paddingTop={14}
        paddingHorizontal={14}
        paddingBottom={24}
        backgroundColor={tokens['surface.panel']}
        borderTopLeftRadius={px(tokens['radius.sheet'])}
        borderTopRightRadius={px(tokens['radius.sheet'])}
        boxShadow={tokens['shadow.pop']}
      >
        {heading && (
          <Text display="block" paddingHorizontal={10} paddingBottom={6} font="mono" fontSize={10.5} letterSpacing={0.63} textTransform="uppercase" color={tokens['text.tertiary']}>
            {heading}
          </Text>
        )}
        {items.map((item) => (
          <Pressable
            key={item.id}
            type="button"
            aria-current={item.active ? 'page' : undefined}
            onClick={() => {
              onClose()
              item.onSelect()
            }}
            display="flex"
            alignItems="center"
            gap={14}
            minHeight={48}
            width="100%"
            paddingHorizontal={10}
            borderRadius={px(tokens['radius.input'])}
            fontSize={15}
            textAlign="left"
            color={item.active ? tokens['accent.ink'] : tokens['text.primary']}
            backgroundColor={item.active ? tokens['accent.soft'] : undefined}
          >
            {item.icon && <Icon name={item.icon} size={18} />}
            {item.label}
          </Pressable>
        ))}
      </Box>
    </>
  )
}

function ReducedBar({ label, accountName, signOutLabel, onSignOut }: { label: string } & NonNullable<MobileBarProps['reduced']>) {
  return (
    <Box tag="nav" aria-label={label} display="flex" alignItems="center" gap={10} flexShrink={0} height={60} paddingHorizontal={14} backgroundColor={tokens['surface.panel']} borderTopWidth={1} borderStyle="solid" borderTopColor={tokens['border.default']}>
      <KairoMark size={24} />
      <Text fontSize={15} fontWeight={600} color={tokens['text.primary']}>
        Kairo
      </Text>
      <Text flexGrow={1} flexShrink={1} flexBasis="0%" minWidth={0} fontSize={12.5} textAlign="right" color={tokens['text.tertiary']} overflow="hidden" textOverflow="ellipsis" whiteSpace="nowrap">
        {accountName}
      </Text>
      <Button variant="secondary" onPress={onSignOut}>
        {signOutLabel}
      </Button>
    </Box>
  )
}

function MobileBar({ label, items = [], more, reduced }: MobileBarProps) {
  const [open, setOpen] = useState(false)
  if (reduced) return <ReducedBar label={label} {...reduced} />
  return (
    <>
      <Box
        tag="nav"
        aria-label={label}
        display="flex"
        flexShrink={0}
        paddingTop={4}
        paddingHorizontal={8}
        paddingBottom={8}
        backgroundColor={tokens['surface.panel']}
        borderTopWidth={1}
        borderStyle="solid"
        borderTopColor={tokens['border.default']}
        position="relative"
        zIndex={tokens['z.sticky']}
      >
        {items.map((item) => (
          <Destination key={item.id} icon={item.icon} label={item.label} active={item.active} onPress={item.onSelect} />
        ))}
        {more && <Destination icon="dots" label={more.label} active={more.items.some((item) => item.active)} unread={more.unread} unreadLabel={more.unreadLabel} expanded={open} onPress={() => setOpen((value) => !value)} />}
      </Box>
      {more && open && <Sheet label={more.label} items={more.items} onClose={() => setOpen(false)} />}
    </>
  )
}

type ModuleMobileBarProps = {
  label: string
  modules: readonly SidebarModule[]
  language: SidebarLanguage
  languageLabel: string
  /** The account as the last destination (PersonMenu with variant "bar"). */
  account: ReactNode
}

function ModuleDestination({ icon, label, name, active, alert, expanded, onPress }: { icon: IconName; label: string; name: string; active?: boolean; alert?: number; expanded?: boolean; onPress: () => void }) {
  return (
    <Pressable
      type="button"
      aria-label={name}
      aria-current={active ? 'page' : undefined}
      aria-expanded={expanded}
      onClick={onPress}
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      gap={3}
      height={52}
      flexGrow={1}
      flexShrink={1}
      flexBasis="0%"
      minWidth={0}
      borderRadius={px(tokens['radius.dialog'])}
      color={active ? tokens['app.barActive'] : tokens['app.barText']}
    >
      <Box position="relative" display="flex" alignItems="center" justifyContent="center" width={48} height={26} borderRadius={px(tokens['radius.pill'])} backgroundColor={active ? tokens['app.barPill'] : undefined}>
        <Icon name={icon} size={20} color={active ? tokens['app.barIcon'] : tokens['app.barText']} />
        {!!alert && (
          <Text position="absolute" top={-3} right={4} font="mono" fontSize={10} lineHeightRatio={1} paddingVertical={2} paddingHorizontal={4} borderRadius={px(tokens['radius.pill'])} backgroundColor={tokens['field.yellow']} color={tokens['color.on-field']} aria-hidden>
            {alert}
          </Text>
        )}
      </Box>
      <Text fontSize={11} fontWeight={500} whiteSpace="nowrap">
        {label}
      </Text>
    </Pressable>
  )
}

/** The bottom bar of the sidebar by modules: one destination per module, language and account. */
function ModuleMobileBar({ label, modules, language, languageLabel, account }: ModuleMobileBarProps) {
  const [openId, setOpenId] = useState<string | null>(null)
  const [languageOpen, setLanguageOpen] = useState(false)
  const open = modules.find((module) => module.id === openId)
  const code = language.value.slice(0, 2).toUpperCase()
  return (
    <>
      <Box
        tag="nav"
        aria-label={label}
        display="flex"
        alignItems="center"
        flexShrink={0}
        paddingTop={4}
        paddingHorizontal={8}
        paddingBottom={8}
        backgroundColor={tokens['app.bar']}
        borderTopWidth={1}
        borderStyle="solid"
        borderTopColor={tokens['app.barLine']}
        position="relative"
        zIndex={tokens['z.sticky']}
      >
        {modules.map((module) => (
          <ModuleDestination
            key={module.id}
            icon={module.icon}
            label={module.shortLabel}
            name={module.alert && module.alertLabel ? `${module.label}, ${module.alertLabel}` : module.label}
            active={module.sections.some((section) => section.active)}
            alert={module.alert}
            expanded={openId === module.id}
            onPress={() => setOpenId((current) => (current === module.id ? null : module.id))}
          />
        ))}
        <Box flexGrow={1} flexShrink={1} flexBasis="0%" minWidth={0} display="flex" justifyContent="center">
          <Popover open={languageOpen} onOpenChange={setLanguageOpen}>
            <PopoverTrigger>
              <Pressable aria-label={`${languageLabel}, ${code}`} display="flex" alignItems="center" justifyContent="center" width="100%" height={52} fontSize={12} fontWeight={600} color={tokens['app.barText']}>
                {code}
              </Pressable>
            </PopoverTrigger>
            <PopoverContent role="menu" label={languageLabel} width={180} side="top" align="end">
              <Menu label={languageLabel}>
                {language.options.map((option) => (
                  <MenuItem key={option.value} label={option.label} current={option.value === language.value} onSelect={() => language.onChange(option.value)} />
                ))}
              </Menu>
            </PopoverContent>
          </Popover>
        </Box>
        <Box flexGrow={1} flexShrink={1} flexBasis="0%" minWidth={0}>
          {account}
        </Box>
      </Box>
      {open && (
        <Sheet
          label={open.label}
          heading={open.label}
          items={open.sections.map((section) => ({ id: section.id, label: section.label, active: section.active, onSelect: section.onSelect }))}
          onClose={() => setOpenId(null)}
        />
      )}
    </>
  )
}

export { MobileBar, ModuleMobileBar }
export type { MobileBarProps, ModuleMobileBarProps, MobileEntry }
