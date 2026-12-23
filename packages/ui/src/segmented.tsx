import type { ReactNode } from 'react'
import { tokens } from '@kairo/tokens'
import { useMinWidth } from './lib/use-min-width'
import { px } from './lib/units'
import { Box, Pressable, Text } from './layout'

// Switches between mutually exclusive modes in place, or filters a list with
// counts. A pill track; the active segment only changes its background.

type SegmentedItem<V extends string> = {
  value: V
  label: string
  /** Leading glyph, for example the priority bars of a list filter. */
  icon?: ReactNode
  /** Count shown after the label, to filter a list. */
  count?: number | null
  /** Amber styling for the internal-note mode. */
  tone?: 'note'
  disabled?: boolean
  /** Key that selects the segment, shown in mono after the label (decorative). */
  shortcut?: string
}

type SegmentedProps<V extends string> = {
  items: readonly SegmentedItem<V>[]
  value: V
  onChange: (value: V) => void
  /** Accessible name of the group. */
  label: string
  /** tablist for composer modes; group (aria-pressed) for language and billing period; radiogroup for one choice among values. */
  semantics?: 'tablist' | 'group' | 'radiogroup'
  /** sm: 24px, inside a draft card; md: 26px; lg: 34px; web: the 40px pill of the public web, 15px, with no shadow on the active segment. */
  size?: 'sm' | 'md' | 'lg' | 'web'
  /** Equal segments across the full width (the theme switch of the account menu). */
  fullWidth?: boolean
}

function Segmented<V extends string>({ items, value, onChange, label, semantics = 'tablist', size = 'md', fullWidth }: SegmentedProps<V>) {
  const wide = useMinWidth(px(tokens['layout.breakpoint-mobile']))
  const web = size === 'web'
  // In the app, narrow screens get taller segments.
  const narrow = !wide && size === 'md'
  const height = web ? 40 : size === 'lg' ? 34 : size === 'sm' ? 24 : narrow ? 36 : px(tokens['size.seg'])
  return (
    <Box
      role={semantics}
      aria-label={label}
      display={fullWidth ? 'flex' : 'inline-flex'}
      maxWidth="100%"
      overflowX="auto"
      padding={2}
      gap={2}
      borderRadius={px(tokens['radius.pill'])}
      backgroundColor={tokens['surface.hover']}
    >
      {items.map((item) => {
        const active = item.value === value
        const note = item.tone === 'note'
        return (
          <Pressable
            key={item.value}
            role={semantics === 'tablist' ? 'tab' : semantics === 'radiogroup' ? 'radio' : undefined}
            aria-selected={semantics === 'tablist' ? active : undefined}
            aria-checked={semantics === 'radiogroup' ? active : undefined}
            aria-pressed={semantics === 'group' ? active : undefined}
            aria-disabled={item.disabled || undefined}
            disabled={item.disabled}
            onClick={() => !item.disabled && onChange(item.value)}
            display="flex"
            alignItems="center"
            justifyContent={fullWidth ? 'center' : undefined}
            flexGrow={fullWidth ? 1 : undefined}
            flexBasis={fullWidth ? '0%' : undefined}
            gap={6}
            flexShrink={0}
            height={height}
            paddingHorizontal={web ? 18 : size === 'lg' ? 16 : size === 'sm' ? 9 : narrow ? 14 : 11}
            borderRadius={px(tokens['radius.pill'])}
            fontSize={web ? 15 : size === 'lg' || narrow ? 13 : 12}
            fontWeight={500}
            color={active ? (note ? tokens['notes.label'] : tokens['text.primary']) : tokens['text.tertiary']}
            hoverStyle={item.disabled || active ? undefined : { color: tokens['text.primary'] }}
            backgroundColor={active ? (note ? tokens['notes.background'] : tokens['surface.panel']) : 'transparent'}
            borderWidth={0}
            opacity={item.disabled ? 0.6 : 1}
            cursor={item.disabled ? 'default' : 'pointer'}
            whiteSpace="nowrap"
          >
            {item.icon}
            {item.label}
            {item.shortcut && (
              <Text font="mono" fontSize={10.5} opacity={0.65} aria-hidden>
                {item.shortcut}
              </Text>
            )}
            {item.count !== undefined && (
              <Text font="mono" fontSize={10.5} opacity={0.65}>
                {item.count === null ? '—' : item.count}
              </Text>
            )}
          </Pressable>
        )
      })}
    </Box>
  )
}

export { Segmented }
export type { SegmentedProps, SegmentedItem }
