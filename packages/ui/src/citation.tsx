import { styled, Text, type GetProps } from '@tamagui/core'
import { tokens } from '@kairo/tokens'
import { domProps } from './lib/dom-props'
import { px } from './lib/units'

// Inline reference inside an AI answer: where the statement it closes comes
// from. It says the short ID of the source, never a phrase; the title gives the
// detail.

const focusRing = {
  outlineWidth: 2,
  outlineStyle: 'solid',
  outlineColor: tokens['border.focus'],
  outlineOffset: 1,
} as const

const CitationFrame = styled(Text, {
  name: 'Citation',
  tag: 'a',
  display: 'inline-flex',
  alignItems: 'center',
  height: 17,
  paddingHorizontal: 5,
  marginHorizontal: 1,
  borderRadius: px(tokens['radius.xs']),
  backgroundColor: tokens['surface.hover'],
  color: tokens['text.secondary'],
  fontFamily: '$mono',
  fontSize: 10.5,
  textDecorationLine: 'none',
  whiteSpace: 'nowrap',
  cursor: 'pointer',
  // Raised 1px from the baseline.
  position: 'relative',
  top: -1,
  focusVisibleStyle: focusRing,
  hoverStyle: { backgroundColor: tokens['accent.soft'], color: tokens['accent.ink'] },
})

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
}

function Citation({ source, title, label, href = '#', onPress, ...props }: CitationProps) {
  return (
    <CitationFrame
      aria-label={label}
      {...domProps({
        href,
        title,
        onClick: (event: { preventDefault: () => void }) => {
          if (!onPress && href !== '#') return
          event.preventDefault()
          onPress?.()
        },
      })}
      {...props}
    >
      {source}
    </CitationFrame>
  )
}

export { Citation }
export type { CitationProps }
