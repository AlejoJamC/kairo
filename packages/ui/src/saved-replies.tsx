import type { ReactElement } from 'react'
import { tokens } from '@kairo/tokens'
import { Icon } from './icon'
import { Box, Pressable, Text } from './layout'
import { PlainInput } from './plain'
import { Popover, PopoverContent, PopoverTrigger } from './popover'

type SavedRepliesProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  search: string
  onSearchChange: (value: string) => void
  loading: boolean
  error?: string | null
  /** Replies matching the search, by category. */
  groups: readonly { category: string; items: readonly { id: string; title: string }[] }[]
  hoveredId: string | null
  onHover: (id: string | null) => void
  onSelect: (id: string) => void
  /** The hovered reply with its variables replaced. */
  preview: { text: string; unresolved: boolean } | null
  labels: { search: string; loading: string; empty: string; preview: string; previewEmpty: string; variablesNote: string }
  /** The button that opens the list. */
  children: ReactElement<Record<string, unknown>>
}

function SavedReplies({ open, onOpenChange, search, onSearchChange, loading, error, groups, hoveredId, onHover, onSelect, preview, labels, children }: SavedRepliesProps) {
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger>{children}</PopoverTrigger>
      <PopoverContent label={labels.search} side="top" align="end" width={320}>
        <Box display="flex" alignItems="center" gap={8} borderBottomWidth={1} borderBottomColor={tokens['color.line']} paddingVertical={8} paddingHorizontal={12} borderStyle="solid">
          <Icon name="search" size={13} color={tokens['color.faint']} />
          <PlainInput placeholder={labels.search} value={search} onChange={(event) => onSearchChange(event.target.value)} flexGrow={1} flexShrink={1} flexBasis="0%" fontSize={13} color={tokens['color.text']} outlineWidth={0} backgroundColor="transparent" borderWidth={0} />
        </Box>
        <Box display="flex" maxHeight="18rem">
          <Box onMouseLeave={() => onHover(null)} minWidth={0} flexGrow={1} flexShrink={1} flexBasis="0%" scroll paddingVertical={4} paddingHorizontal={0}>
            {loading && (
              <Text tag="p" paddingVertical={16} paddingHorizontal={12} textAlign="center" fontSize={12} color={tokens['color.faint']} display="block">{labels.loading}</Text>
            )}
            {error && (
              <Text tag="p" paddingVertical={16} paddingHorizontal={12} textAlign="center" fontSize={12} color="var(--kairo-color-bad)" display="block">{error}</Text>
            )}
            {!loading && !error && groups.length === 0 && (
              <Text tag="p" paddingVertical={16} paddingHorizontal={12} textAlign="center" fontSize={12} color={tokens['color.faint']} display="block">{labels.empty}</Text>
            )}
            {!loading && !error && groups.map(({ category, items }) => (
              <Box key={category}>
                <Text tag="p" paddingTop={8} paddingHorizontal={12} paddingBottom={2} fontSize={10} fontWeight={600} textTransform="uppercase" letterSpacing={0.6} color={tokens['color.faint']} display="block">{category}</Text>
                {items.map((item) => (
                  <Pressable key={item.id} type="button" onMouseEnter={() => onHover(item.id)} onClick={() => onSelect(item.id)} width="100%" paddingVertical={6} paddingHorizontal={12} textAlign="left" fontSize={13} color={tokens['color.text']} backgroundColor={hoveredId === item.id ? tokens['color.sunk'] : 'none'} borderWidth={0} cursor="pointer" outlineWidth={0}>
                    {item.title}
                  </Pressable>
                ))}
              </Box>
            ))}
          </Box>
          <Box width={176} flexShrink={0} scroll borderLeftWidth={1} borderLeftColor={tokens['color.line']} backgroundColor={tokens['color.sunk']} padding={12} borderStyle="solid">
            <Text tag="p" marginBottom={4} fontSize={10} fontWeight={600} textTransform="uppercase" letterSpacing={0.6} color={tokens['color.faint']} display="block">{labels.preview}</Text>
            {preview ? (
              <>
                <Text tag="p" whiteSpace="pre-wrap" fontSize={11} lineHeight={17.05} color={tokens['color.muted']} display="block">{preview.text}</Text>
                {preview.unresolved && (
                  <Text tag="p" marginTop={8} fontSize={10} color={tokens['color.faint']} fontStyle="italic" display="block">{labels.variablesNote}</Text>
                )}
              </>
            ) : (
              <Text tag="p" fontSize={11} color={tokens['color.faint']} display="block">{labels.previewEmpty}</Text>
            )}
          </Box>
        </Box>
      </PopoverContent>
    </Popover>
  )
}

export { SavedReplies }
