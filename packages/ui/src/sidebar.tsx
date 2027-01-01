import { useState, type ReactNode } from 'react'
import { tokens } from '@kairo/tokens'
import { IconButton } from './button'
import { Icon, type IconName } from './icon'
import { Kbd } from './kbd'
import { KairoMark } from './kairo-mark'
import { Badge } from './badge'
import { Box, Pressable, Text } from './layout'
import { Menu, MenuItem } from './menu'
import { HOVER_ON_FIELD, NavItem } from './nav-item'
import { Popover, PopoverContent, PopoverTrigger } from './popover'
import { Tooltip } from './tooltip'
import { px } from './lib/units'
import { useMinWidth } from './lib/use-min-width'
import { useWindowChrome, WindowControlsSlot } from './window-chrome'

// First column of the dashboard shell, a blue rail: where the agent is and how
// much each view holds. It starts collapsed and expands to names.

type SidebarEntry = {
  id: string
  icon: IconName
  label: string
  active?: boolean
  count?: number
  /** The count in words ("9 tickets"). */
  countLabel?: string
  /** The count could not be computed. */
  countError?: boolean
  onSelect: () => void
}

type SidebarLanguage = {
  value: string
  options: readonly { value: string; label: string }[]
  onChange: (value: string) => void
}

type SidebarProps = {
  collapsed: boolean
  onToggleCollapsed: () => void
  /** The bell with its popover (see SidebarBell). */
  bell?: ReactNode
  search?: {
    /** Accessible name ("Search or run a command"). */
    label: string
    /** Text of the expanded pill ("Search"). */
    shortLabel: string
    shortcut: string
    onOpen: () => void
  }
  /** Two groups: the work views, then management. */
  groups: readonly (readonly SidebarEntry[])[]
  language?: SidebarLanguage
  /** The account button with its popover (AccountMenu). */
  account: ReactNode
  /** The shortcut that expands and collapses ("⌃⌘S"). */
  collapseShortcut?: string
  labels: {
    /** Accessible name of the navigation ("Sidebar"). */
    nav: string
    collapse: string
    expand: string
    language: string
  }
}

type SidebarBellProps = {
  /** Total unread (notifications plus mentions); 0 or null shows no count. */
  count?: number | null
  /** There is an unread mention among them. */
  hasMention?: boolean
  /** "Notifications". */
  label: string
  /** "3 unread". */
  unreadLabel?: string
  /** The notifications could not be loaded. */
  failed?: boolean
  open?: boolean
  [key: string]: unknown
}

const RING = `0 0 0 2px ${tokens['field.blue']}`

/** The bell of the rail header: unread total, and an "@" when one is a mention. */
function SidebarBell({ count, hasMention, label, unreadLabel, failed, open, ...rest }: SidebarBellProps) {
  const badge = failed ? '!' : count ? (count > 99 ? '99+' : count) : null
  return (
    <IconButton
      label={count && unreadLabel ? `${label}, ${unreadLabel}` : label}
      width={36}
      height={36}
      borderRadius={px(tokens['radius.dialog'])}
      backgroundColor={open ? HOVER_ON_FIELD : 'transparent'}
      hoverStyle={{ backgroundColor: HOVER_ON_FIELD }}
      {...(rest as object)}
    >
      <Box position="relative" display="flex" alignItems="center" justifyContent="center" width={36} height={36}>
        <Icon name="bell" size={16} color={tokens['text.onAccent']} />
        {badge !== null && (
          <Box position="absolute" top={1} right={0} display="flex" alignItems="center" justifyContent="center" minWidth={15} height={15} paddingHorizontal={3} borderRadius={px(tokens['radius.pill'])} backgroundColor={tokens['field.yellow']} boxShadow={RING} aria-hidden>
            <Text font="mono" fontSize={9} fontWeight={600} lineHeightRatio={1} color={tokens['color.on-field']}>
              {badge}
            </Text>
          </Box>
        )}
        {hasMention && (
          <Box position="absolute" bottom={1} right={0} display="flex" alignItems="center" justifyContent="center" width={15} height={15} borderRadius={px(tokens['radius.pill'])} backgroundColor={tokens['text.onAccent']} boxShadow={RING} aria-hidden>
            <Text fontSize={10} fontWeight={600} lineHeightRatio={1} color={tokens['accent.default']}>
              @
            </Text>
          </Box>
        )}
      </Box>
    </IconButton>
  )
}

function Brand() {
  return (
    <Box display="flex" alignItems="center" justifyContent="center" width={38} height={38} flexShrink={0} circle backgroundColor={tokens['text.onAccent']} aria-hidden>
      <KairoMark size={24} />
    </Box>
  )
}

/** The current language as two letters; a press shows the options before switching. */
function LanguageControl({ language, label }: { language: SidebarLanguage; label: string }) {
  const code = language.value.slice(0, 2).toUpperCase()
  return (
    <Popover>
      <PopoverTrigger>
        <Pressable
          aria-label={`${label}, ${code}`}
          display="flex"
          alignItems="center"
          justifyContent="center"
          width={px(tokens['size.nav'])}
          height={36}
          borderRadius={px(tokens['radius.dialog'])}
          color={tokens['text.onAccent']}
          fontSize={12}
          fontWeight={600}
          hoverStyle={{ backgroundColor: HOVER_ON_FIELD }}
        >
          {code}
        </Pressable>
      </PopoverTrigger>
      <PopoverContent role="menu" label={label} width={180} side="right" align="end">
        <Menu label={label}>
          {language.options.map((option) => (
            <MenuItem key={option.value} label={option.label} current={option.value === language.value} onSelect={() => language.onChange(option.value)} />
          ))}
        </Menu>
      </PopoverContent>
    </Popover>
  )
}

function Divider({ collapsed }: { collapsed: boolean }) {
  return (
    <Box
      aria-hidden
      height={1}
      flexShrink={0}
      width={collapsed ? 24 : undefined}
      marginVertical={collapsed ? 6 : 8}
      marginHorizontal={collapsed ? 0 : 13}
      backgroundColor={`color-mix(in srgb, ${tokens['text.onAccent']} 40%, transparent)`}
    />
  )
}

function Sidebar({ collapsed, onToggleCollapsed, bell, search, groups, language, account, collapseShortcut, labels }: SidebarProps) {
  const macosWindow = useWindowChrome()
  const width = px(tokens[collapsed ? (macosWindow ? 'layout.sidebar-desktop' : 'layout.sidebar-collapsed') : 'layout.sidebar'])
  const toggleLabel = collapsed ? labels.expand : labels.collapse

  const toggle = (
    <Tooltip label={toggleLabel} shortcut={collapseShortcut} side="right">
      <IconButton
        label={toggleLabel}
        aria-expanded={!collapsed}
        {...(collapseShortcut ? { 'aria-keyshortcuts': 'Control+Meta+S' } : null)}
        width={36}
        height={36}
        borderRadius={px(tokens['radius.dialog'])}
        hoverStyle={{ backgroundColor: HOVER_ON_FIELD }}
        onPress={onToggleCollapsed}
      >
        <Icon name="sidebar" size={16} color={tokens['text.onAccent']} />
      </IconButton>
    </Tooltip>
  )

  const searchButton = !search ? null : collapsed ? (
    <Tooltip label={search.label} shortcut={search.shortcut} side="right">
      <IconButton label={search.label} width={px(tokens['size.nav'])} height={36} borderRadius={px(tokens['radius.dialog'])} hoverStyle={{ backgroundColor: HOVER_ON_FIELD }} onPress={search.onOpen}>
        <Icon name="search" size={16} color={tokens['text.onAccent']} />
      </IconButton>
    </Tooltip>
  ) : (
    <Pressable
      aria-label={search.label}
      onClick={search.onOpen}
      display="flex"
      alignItems="center"
      gap={12}
      width="100%"
      height={36}
      marginBottom={8}
      paddingHorizontal={13}
      borderRadius={px(tokens['radius.pill'])}
      borderWidth={1}
      borderStyle="solid"
      borderColor={`color-mix(in srgb, ${tokens['text.onAccent']} 50%, transparent)`}
      color={tokens['text.onAccent']}
      hoverStyle={{ backgroundColor: HOVER_ON_FIELD }}
    >
      <Icon name="search" size={16} />
      <Text flexGrow={1} flexShrink={1} flexBasis="0%" minWidth={0} fontSize={13.5} textAlign="left" overflow="hidden" textOverflow="ellipsis" whiteSpace="nowrap">
        {search.shortLabel}
      </Text>
      <Kbd alignSelf="center" tone="onAccent">{search.shortcut}</Kbd>
    </Pressable>
  )

  return (
    <Box
      tag="nav"
      aria-label={labels.nav}
      display="flex"
      flexDirection="column"
      alignItems={collapsed ? 'center' : 'stretch'}
      gap={8}
      flexShrink={0}
      width={width}
      overflowX="hidden"
      overflowY="auto"
      paddingTop={macosWindow ? 0 : 12}
      paddingBottom={12}
      paddingHorizontal={collapsed ? 0 : 10}
      backgroundColor={tokens['field.blue']}
      color={tokens['text.onAccent']}
      transition="width 160ms ease"
    >
      {macosWindow && (
        <Box dragRegion display="flex" alignItems="center" alignSelf="stretch" height={44} flexShrink={0} marginHorizontal={collapsed ? 0 : -10} paddingLeft={14}>
          <WindowControlsSlot />
        </Box>
      )}
      <Box display="flex" flexDirection={collapsed ? 'column' : 'row'} alignItems="center" gap={8} marginBottom={collapsed ? 0 : 8}>
        <Box display="flex" marginLeft={collapsed ? 0 : 3}>
          <Brand />
        </Box>
        {!collapsed && (
          <Text flexGrow={1} flexShrink={1} flexBasis="0%" paddingLeft={2} fontSize={15} fontWeight={600} letterSpacing={-0.15}>
            Kairo
          </Text>
        )}
        {bell}
        {toggle}
      </Box>
      {searchButton}
      {groups.map((group, index) => (
        <Box key={index} display="flex" flexDirection="column" alignItems={collapsed ? 'center' : 'stretch'} gap={collapsed ? 8 : 2}>
          {index > 0 && <Divider collapsed={collapsed} />}
          {group.map((entry) => {
            const item = (
              <NavItem
                icon={entry.icon}
                label={entry.label}
                active={entry.active}
                collapsed={collapsed}
                small={index > 0}
                count={entry.count}
                countLabel={entry.countLabel}
                countError={entry.countError}
                onPress={entry.onSelect}
              />
            )
            const name = entry.countLabel ? `${entry.label}, ${entry.countLabel}` : entry.label
            return <Box key={entry.id}>{collapsed ? <Tooltip label={name} side="right">{item}</Tooltip> : item}</Box>
          })}
        </Box>
      ))}
      <Box flexGrow={1} />
      <Box display="flex" flexDirection="column" alignItems={collapsed ? 'center' : 'stretch'} gap={8}>
        <Box display="flex" justifyContent={collapsed ? 'center' : 'flex-start'}>
          {language && <LanguageControl language={language} label={labels.language} />}
        </Box>
        {account}
      </Box>
    </Box>
  )
}

type SidebarSection = { id: string; label: string; active?: boolean; onSelect: () => void }

type SidebarModule = {
  id: string
  icon: IconName
  label: string
  /** One word for the bottom bar, where the module name does not fit. */
  shortLabel: string
  /** Things to attend to inside the module, not how many there are. */
  alert?: number
  /** The alert in words ("6 errors in 24 hours"). */
  alertLabel?: string
  sections: readonly SidebarSection[]
}

type ModuleSidebarProps = {
  /** Name next to the symbol ("Kelan"). */
  appName: string
  /** Pill next to the name that tells the app apart ("Admin"). */
  appTag?: string
  modules: readonly SidebarModule[]
  collapsed: boolean
  onToggleCollapsed: () => void
  language: SidebarLanguage
  /** The account button with its popover (PersonMenu). */
  account: (collapsed: boolean) => ReactNode
  collapseShortcut?: string
  labels: { nav: string; collapse: string; expand: string; language: string }
}

/** Collapsed module: a press opens its sections in a popover beside the rail. */
function ModuleFlyout({ module, current }: { module: SidebarModule; current: boolean }) {
  const [open, setOpen] = useState(false)
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger>
        <NavItem icon={module.icon} label={module.label} collapsed active={current} alert={module.alert} alertLabel={module.alertLabel} />
      </PopoverTrigger>
      <PopoverContent role="menu" label={module.label} width={216} side="right" align="start">
        <Menu label={module.label}>
          {module.sections.map((section) => (
            <MenuItem
              key={section.id}
              label={section.label}
              current={section.active}
              onSelect={() => {
                setOpen(false)
                section.onSelect()
              }}
            />
          ))}
        </Menu>
      </PopoverContent>
    </Popover>
  )
}

/** The sidebar by modules, for an app with more pages than work views. */
function ModuleSidebar({ appName, appTag, modules, collapsed, onToggleCollapsed, language, account, collapseShortcut, labels }: ModuleSidebarProps) {
  // Between the two breakpoints the page needs the width: the rail stays collapsed.
  const roomy = useMinWidth(px(tokens['layout.breakpoint-wide']))
  const narrow = collapsed || !roomy
  const toggleLabel = narrow ? labels.expand : labels.collapse

  const toggle = (
    <Tooltip label={toggleLabel} shortcut={collapseShortcut} side="right">
      <IconButton
        label={toggleLabel}
        aria-expanded={!narrow}
        {...(collapseShortcut ? { 'aria-keyshortcuts': 'Control+Meta+S' } : null)}
        width={44}
        height={36}
        borderRadius={px(tokens['radius.dialog'])}
        hoverStyle={{ backgroundColor: tokens['app.frameHover'] }}
        onPress={onToggleCollapsed}
      >
        <Icon name="sidebar" size={16} color={tokens['text.onAccent']} />
      </IconButton>
    </Tooltip>
  )

  return (
    <Box
      tag="nav"
      aria-label={labels.nav}
      display="flex"
      flexDirection="column"
      alignItems={narrow ? 'center' : 'stretch'}
      gap={2}
      flexShrink={0}
      width={px(tokens[narrow ? 'layout.sidebar-collapsed' : 'layout.sidebar'])}
      overflow="hidden"
      paddingVertical={12}
      paddingHorizontal={narrow ? 8 : 10}
      backgroundColor={tokens['app.frame']}
      color={tokens['text.onAccent']}
      transition="width 160ms ease"
    >
      <Box display="flex" alignItems="center" gap={10} paddingHorizontal={narrow ? 0 : 3} marginBottom={14}>
        <Brand />
        {!narrow && (
          <>
            <Text flexGrow={1} flexShrink={1} flexBasis="0%" fontSize={15} fontWeight={600} letterSpacing={-0.15}>
              {appName}
            </Text>
            {appTag && (
              <Badge variant="app" alignSelf="center" paddingHorizontal={9} marginRight={3}>
                {appTag}
              </Badge>
            )}
          </>
        )}
      </Box>
      <Box display="flex" flexDirection="column" alignItems={narrow ? 'center' : 'stretch'} gap={2} flexGrow={1} flexShrink={1} flexBasis="0%" minHeight={0} overflowY="auto" marginBottom={16}>
        {modules.map((module) => {
          const current = module.sections.some((section) => section.active)
          if (narrow) return <ModuleFlyout key={module.id} module={module} current={current} />
          return (
            <Box key={module.id} display="flex" flexDirection="column" gap={2} flexShrink={0}>
              {/* One module open at a time: the one of the current page. */}
              <NavItem icon={module.icon} label={module.label} alert={module.alert} alertLabel={module.alertLabel} expanded={current} onPress={() => { if (!current) module.sections[0]?.onSelect() }} />
              {current && (
                <Box display="flex" flexDirection="column" gap={2} paddingBottom={8}>
                  {module.sections.map((section) => (
                    <NavItem key={section.id} variant="section" label={section.label} active={section.active} onPress={section.onSelect} />
                  ))}
                </Box>
              )}
            </Box>
          )
        })}
      </Box>
      {/* The tag takes the place beside the name, so the collapse button sits here, above the language. */}
      <Box display="flex" flexDirection="column" alignItems={narrow ? 'center' : 'flex-start'} gap={2} marginBottom={narrow ? 4 : 8}>
        {toggle}
        <LanguageControl language={language} label={labels.language} />
      </Box>
      {account(narrow)}
    </Box>
  )
}

export { Sidebar, SidebarBell, ModuleSidebar }
export type { SidebarBellProps, SidebarEntry, SidebarLanguage, SidebarProps, ModuleSidebarProps, SidebarModule, SidebarSection }
