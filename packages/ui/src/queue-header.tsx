import type { ReactNode } from 'react'
import { tokens } from '@kairo/tokens'
import { IconButton } from './button'
import { Icon } from './icon'
import { Box, Text } from './layout'
import { Tooltip } from './tooltip'
import { PriorityGlyph, type PriorityLevel } from './priority-glyph'
import { Segmented } from './segmented'
import { VisuallyHidden } from './lib/visually-hidden'
import { px } from './lib/units'
import { useMinWidth } from './lib/use-min-width'
import { useWindowChrome } from './window-chrome'

// Header of the queue pane: which view it is, how much it holds, its filters and
// at most one notice. The list of ticket rows follows the header.

type QueueBarVariant = 'filters' | 'plain' | 'pills'

type QueueHeaderProps = {
  title: string
  /** "6/8" in Triage, a total elsewhere; undefined hides it, null shows a dash. */
  count?: string | number | null
  /** Screen reader text of the count ("6 of 8 open tickets"). */
  countLabel?: string
  description?: string
  /** Secondary button of the title line ("Classify"). */
  action?: ReactNode
  /** Priority filters or filter-pill tabs. */
  bar?: ReactNode
  /** plain: an empty 10px bar; filters / pills: the bar holds `bar`. */
  barVariant?: QueueBarVariant
  /** One queue-notice under the filters. */
  notice?: ReactNode
  /** Opens the search; drawn on narrow screens, where there is no sidebar. */
  search?: { label: string; onOpen: () => void }
  /** Button at the end of the title line that hides the ticket list. */
  hideList?: { label: string; shortcut: string; keyshortcuts: string; controls?: string; onHide: () => void }
}

function QueueHeader({ title, count, countLabel, description, action, bar, barVariant = 'filters', notice, search, hideList }: QueueHeaderProps) {
  const macosWindow = useWindowChrome()
  const wide = useMinWidth(px(tokens['layout.breakpoint-mobile']))
  return (
    <Box display="flex" flexDirection="column" flexShrink={0}>
      <Box dragRegion={macosWindow} display="flex" alignItems="center" gap={8} minHeight={px(tokens['size.header'])} paddingTop={14} paddingRight={wide ? 10 : 8} paddingLeft={wide ? 18 : 16}>
        <Text tag="h1" margin={0} fontSize={wide ? 20 : 24} fontWeight={600} lineHeightRatio={1.3} letterSpacing={wide ? -0.24 : -0.48} color={tokens['text.primary']}>
          {title}
        </Text>
        {count !== undefined && (
          <Text font="mono" fontSize={12} color={tokens['text.tertiary']}>
            {count === null ? '—' : count}
            {countLabel && <VisuallyHidden>{countLabel}</VisuallyHidden>}
          </Text>
        )}
        <Box dragRegion={macosWindow} flexGrow={1} alignSelf="stretch" />
        {action}
        {!wide && search && (
          <IconButton label={search.label} size="lg" onPress={search.onOpen}>
            <Icon name="search" size={18} color={tokens['text.secondary']} />
          </IconButton>
        )}
        {wide && hideList && (
          <Tooltip label={hideList.label} shortcut={hideList.shortcut}>
            <IconButton label={hideList.label} aria-keyshortcuts={hideList.keyshortcuts} aria-controls={hideList.controls} aria-expanded onPress={hideList.onHide}>
              <Icon name="panel" size={15} color={tokens['text.tertiary']} />
            </IconButton>
          </Tooltip>
        )}
      </Box>
      {description && (
        <Text tag="p" display="block" margin={0} marginTop={4} marginHorizontal={18} fontSize={12.5} lineHeightRatio={1.5} color={tokens['text.tertiary']}>
          {description}
        </Text>
      )}
      {barVariant === 'plain' ? (
        <Box height={10} />
      ) : (
        <Box display="flex" alignItems="center" gap={4} paddingTop={8} paddingBottom={10} paddingHorizontal={14} overflowX="auto">
          {bar}
        </Box>
      )}
      {notice}
    </Box>
  )
}

type PriorityFilterTabsProps = {
  value: 'all' | PriorityLevel
  onChange: (value: 'all' | PriorityLevel) => void
  /** Open tickets with each priority; null while there is no data. */
  counts: { all: number | null; P1: number | null; P2: number | null; P3: number | null }
  labels: { priority: string; all: string }
}

/** All · P1 · P2 · P3: the view tabs of the Triage queue, each with its glyph and count. */
function PriorityFilterTabs({ value, onChange, counts, labels }: PriorityFilterTabsProps) {
  return (
    <Segmented
      label={labels.priority}
      value={value}
      onChange={onChange}
      items={[
        { value: 'all', label: labels.all, count: counts.all },
        ...(['P1', 'P2', 'P3'] as const).map((level) => ({
          value: level,
          label: level,
          icon: <PriorityGlyph priority={level} size={12} label={false} aria-hidden />,
          count: counts[level],
        })),
      ]}
    />
  )
}

export { PriorityFilterTabs, QueueHeader }
export type { PriorityFilterTabsProps, QueueBarVariant, QueueHeaderProps }
