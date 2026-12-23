import { styled, Text as TamaguiText, type GetProps } from '@tamagui/core'
import { tokens } from '@kairo/tokens'
import { domProps } from './lib/dom-props'
import { px } from './lib/units'
import { styleProps } from './lib/style-props'
import { useState } from 'react'
import { Button } from './button'
import { Box, Text } from './layout'
import { Popover, PopoverContent, PopoverTrigger } from './popover'

// Inline reference inside an AI answer: where the statement it closes comes
// from. It says the short ID of the source, never a phrase; the title gives the
// detail.


const CitationFrame = styled(TamaguiText, {
  name: 'Citation',
  render: 'a',
  display: 'inline-flex',
  alignItems: 'center',
  height: 17,
  paddingHorizontal: 5,
  marginHorizontal: 1,
  borderRadius: px(tokens['radius.xs']),
  backgroundColor: { default: tokens['surface.hover'], hover: tokens['accent.soft'] },
  color: { default: tokens['text.secondary'], hover: tokens['accent.ink'] },
  fontFamily: tokens['font.family.mono'] as never,
  fontSize: 10.5,
  textDecorationLine: 'none',
  whiteSpace: 'nowrap',
  cursor: 'pointer',
  // Raised 1px from the baseline.
  position: 'relative',
  top: -1,
  outlineWidth: { 'focus-visible': 2 },
  outlineStyle: { 'focus-visible': 'solid' },
  outlineColor: { 'focus-visible': tokens['border.focus'] },
  outlineOffset: { 'focus-visible': 1 },
})

type CitationPreview = {
  title: string
  /** What the source is: "Knowledge article", "Resolved ticket". */
  state: string
  /** The cited text; absent when the source brought none. */
  fragment?: string
  openLabel: string
  onOpen: () => void
}

type CitationProps = Omit<GetProps<typeof CitationFrame>, 'children' | 'onPress' | 'href'> & {
  /** The short ID of the source: "thread", "KB-014", "KAI-892". */
  source: string
  /** The detail of the source, shown as its title. */
  title?: string
  /** Required: the accessible name, "Source: KB-014, Duplicate charge and reversal policy". */
  label: string
  /** Where the source opens. The destination is not designed; the caller decides. */
  href?: string
  onPress?: () => void
  /** With it, pressing opens a preview of the source instead of following `href`. */
  preview?: CitationPreview
}

function Citation({ source, title, label, href = '#', onPress, preview, ...props }: CitationProps) {
  const [open, setOpen] = useState(false)
  const frame = (
    <CitationFrame
      aria-label={label}
      {...domProps({
        href,
        title,
        onClick: (event: { preventDefault: () => void }) => {
          if (!preview && !onPress && href !== '#') return
          event.preventDefault()
          onPress?.()
        },
      })}
      {...styleProps(props)}
    >
      {source}
    </CitationFrame>
  )
  if (!preview) return frame
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger>{frame}</PopoverTrigger>
      <PopoverContent label={label} width={300}>
        <Box display="flex" flexDirection="column" alignItems="flex-start" gap={6} paddingVertical={12} paddingHorizontal={12}>
          <Text font="mono" fontSize={11} color={tokens['text.tertiary']}>
            {[source, preview.state].filter(Boolean).join(' · ')}
          </Text>
          {preview.title && (
            <Text fontSize={13} fontWeight={600} color={tokens['text.primary']}>
              {preview.title}
            </Text>
          )}
          {preview.fragment && (
            <Text fontSize={12.5} lineHeightRatio={1.5} color={tokens['text.secondary']}>
              {preview.fragment}
            </Text>
          )}
          <Button
            variant="link"
            size="sm"
            onPress={() => {
              setOpen(false)
              preview.onOpen()
            }}
          >
            {preview.openLabel}
          </Button>
        </Box>
      </PopoverContent>
    </Popover>
  )
}

export { Citation }
export type { CitationProps, CitationPreview }
