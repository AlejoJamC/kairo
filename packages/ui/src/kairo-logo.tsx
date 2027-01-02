import { tokens } from '@kairo/tokens'
import { KairoMark } from './kairo-mark'
import { Box, Text } from './layout'
import { px } from './lib/units'

// The logotype: the symbol and the word "Kairo" (Inter 600, tight tracking). Every measure is a proportion of the symbol height.

type KairoLogoProps = {
  /** Symbol height in px; the word scales with it. */
  size?: number
  layout?: 'horizontal' | 'stacked'
  /** The word in white, for the accent background. */
  onAccent?: boolean
  /** Name of another app of the family, with the same symbol. */
  name?: string
  /** Without the symbol, when the symbol is already large next to it. */
  wordOnly?: boolean
}

// Word size and gap, as a fraction of the symbol height.
const PROPORTIONS = {
  horizontal: { word: 20 / 24, gap: 8 / 24 },
  stacked: { word: 0.6, gap: 0.115 },
} as const

function KairoLogo({ size = 24, layout = 'horizontal', onAccent = false, name = 'Kairo', wordOnly }: KairoLogoProps) {
  const { word, gap } = PROPORTIONS[layout]
  // Alone, the word never goes below 20px.
  const fontSize = wordOnly ? Math.max(20, size * word) : size * word

  return (
    <Box display="inline-flex" flexDirection={layout === 'stacked' ? 'column' : 'row'} alignItems="center" gap={size * gap}>
      {!wordOnly && <KairoMark size={size} />}
      <Text font="sans" fontSize={fontSize} fontWeight={600} letterSpacing={-0.04 * fontSize} lineHeightRatio={1} color={onAccent ? tokens['text.onAccent'] : tokens['text.primary']}>
        {name}
      </Text>
    </Box>
  )
}

/** The symbol in white on a 40px accent plate. */
function KairoMarkPlate({ label }: { label: string }) {
  return (
    <Box display="inline-flex" alignItems="center" justifyContent="center" width={40} height={40} borderRadius={px(tokens['radius.input'])} backgroundColor={tokens['accent.default']}>
      <KairoMark size={24} ink={tokens['text.onAccent']} label={label} />
    </Box>
  )
}

export { KairoLogo, KairoMarkPlate }
export type { KairoLogoProps }
