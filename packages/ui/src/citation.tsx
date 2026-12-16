import { styled, Text, type GetProps } from '@tamagui/core'
import { tokens } from '@kairo/tokens'
import { domProps } from './lib/dom-props'
import { px } from './lib/units'
import { styleProps } from './lib/style-props'

// Inline reference inside an AI answer: where the statement it closes comes
// from. It says the short ID of the source, never a phrase; the title gives the
// detail.


const CitationFrame = styled(Text, {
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
      {...styleProps(props)}
    >
      {source}
    </CitationFrame>
  )
}

export { Citation }
export type { CitationProps }
