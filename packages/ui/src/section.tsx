import type { ReactNode } from 'react'
import { tokens } from '@kairo/tokens'
import { Chip } from './chip'
import { Icon } from './icon'
import { KairoCharacter } from './kairo-character'
import { Box, Pressable, Text } from './layout'
import { useMinWidth } from './lib/use-min-width'
import { useFluidSize } from './lib/use-viewport-width'

// Anatomy of a public web section: container, vertical rhythm, header and
// alternating backgrounds. The grid background is decorative.

type SectionProps = {
  /** Background: page and sidebar alternate; one dark band per page; orange, violet and blue are color bands. */
  surface?: 'page' | 'sidebar' | 'inverse' | 'orange' | 'violet' | 'blue'
  /** Public web rhythm: no borders between sections, the background change is enough. */
  flat?: boolean
  /** Narrow container (960px) for text-heavy sections. */
  narrow?: boolean
  /** First section of a page has no top border. */
  first?: boolean
  /** Masked grid, only in hero, final CTA, auth and wizard. */
  grid?: boolean
  /** Vertical padding that replaces the section rhythm, for the hero and the channels strip. */
  paddingTop?: number
  paddingBottom?: number
  id?: string
  /** Lets content such as a sticky column cross the section edge; a section clips by default. */
  unclipped?: boolean
  children: ReactNode
}

const BACKGROUND = {
  page: tokens['surface.page'],
  sidebar: tokens['surface.sidebar'],
  inverse: tokens['surface.inverse'],
  orange: tokens['field.orange'],
  violet: tokens['field.violet'],
  blue: tokens['field.blue'],
} as const

const INK = {
  orange: tokens['color.on-field'],
  violet: tokens['text.onAccent'],
  blue: tokens['text.onAccent'],
} as const

function GridBackground() {
  return (
    <Box
      aria-hidden
      position="absolute"
      top={0}
      right={0}
      bottom={0}
      left={0}
      pointerEvents="none"
      backgroundImage={`linear-gradient(${tokens['border.default']} 1px, transparent 1px), linear-gradient(90deg, ${tokens['border.default']} 1px, transparent 1px)`}
      opacity={0.6}
    />
  )
}

function Section({ surface = 'page', flat, narrow, first, grid, paddingTop, paddingBottom, id, unclipped, children }: SectionProps) {
  const tablet = useMinWidth(720)
  return (
    <Box
      tag="section"
      id={id}
      position="relative"
      paddingTop={paddingTop ?? (tablet ? 96 : 64)}
      paddingBottom={paddingBottom ?? (tablet ? 96 : 64)}
      backgroundColor={BACKGROUND[surface]}
      borderTopWidth={first || flat ? 0 : 1}
      borderStyle="solid"
      borderTopColor={tokens['border.default']}
      overflow={unclipped ? 'visible' : 'hidden'}
      color={surface === 'orange' || surface === 'violet' || surface === 'blue' ? INK[surface] : undefined}
    >
      {grid && <GridBackground />}
      <Box position="relative" maxWidth={narrow ? 960 : 1200} marginHorizontal="auto" paddingHorizontal={tablet ? 32 : 16}>
        {children}
      </Box>
    </Box>
  )
}

type SectionHeaderProps = {
  /** Numbered eyebrow of the app and the older pages; the landing has none. */
  eyebrow?: string
  title: ReactNode
  body?: string
  /** Heading level. */
  level?: 'h1' | 'h2'
  inverse?: boolean
  /** Text color of a color band; replaces the default ink. */
  ink?: string
}

function SectionHeader({ eyebrow, title, body, level = 'h2', inverse, ink }: SectionHeaderProps) {
  const tablet = useMinWidth(720)
  const fluid = useFluidSize(32, 4, 56)
  const size = tablet ? fluid : 29
  const color = ink ?? (inverse ? tokens['color.inverse-text'] : tokens['text.primary'])
  return (
    <Box display="flex" flexDirection="column" gap={20} marginBottom={tablet ? 32 : 24}>
      {eyebrow && (
        <Text tag="div" display="block" font="mono" fontSize={11.5} letterSpacing={0.7} textTransform="uppercase" color={inverse ? tokens['color.inverse-faint'] : tokens['text.tertiary']}>
          {eyebrow}
        </Text>
      )}
      <Text tag={level} display="block" margin={0} fontSize={size} fontWeight={600} letterSpacing={-size * 0.034} lineHeightRatio={tablet ? 1.05 : 1.08} color={color}>
        {title}
      </Text>
      {body && (
        <Text tag="p" display="block" margin={0} maxWidth={720} fontSize={tablet ? 17 : 16} lineHeightRatio={1.6} color={ink ?? (inverse ? tokens['color.inverse-faint'] : tokens['text.primary'])}>
          {body}
        </Text>
      )}
    </Box>
  )
}

type HighlightProps = {
  children: string
  /** accent: the title highlight; white: on the blue band; orange: on the violet band. */
  tone?: 'accent' | 'white' | 'orange'
}

const HIGHLIGHT = {
  accent: { background: tokens['accent.default'], ink: tokens['text.onAccent'] },
  white: { background: tokens['surface.page'], ink: tokens['accent.default'] },
  orange: { background: tokens['field.orange'], ink: tokens['color.on-field'] },
} as const

/** One or two words of a title on a pill, with room for accents and descenders. */
function Highlight({ children, tone = 'accent' }: HighlightProps) {
  const palette = HIGHLIGHT[tone]
  return (
    <Text inlineBlock lineHeightRatio={1} paddingTop="0.14em" paddingBottom="0.22em" paddingHorizontal="0.34em" borderRadius={999} whiteSpace="nowrap" backgroundColor={palette.background} color={palette.ink}>
      {children}
    </Text>
  )
}

type ColorFieldProps = {
  field: 'blue' | 'lilac' | 'orange' | 'violet' | 'yellow'
  /** Describes the product pieces inside, for assistive technology. */
  label?: string
  minHeight?: number
  padding?: number
  paddingBottom?: number
  children?: ReactNode
}

const FIELD_INK = { blue: tokens['text.onAccent'], violet: tokens['text.onAccent'], lilac: tokens['color.on-field'], orange: tokens['color.on-field'], yellow: tokens['color.on-field'] } as const

/** A brand stage: a rounded panel in one of the five field colors. */
function ColorField({ field, label, minHeight, padding, paddingBottom, children }: ColorFieldProps) {
  const accessibility = label ? ({ role: 'img', 'aria-label': label } as const) : {}
  return (
    <Box position="relative" borderRadius={28} overflow="hidden" backgroundColor={tokens[`field.${field}`]} color={FIELD_INK[field]} minHeight={minHeight} padding={padding} paddingBottom={paddingBottom} {...accessibility}>
      {children}
    </Box>
  )
}

type SectionStepsProps = {
  items: readonly { title: string; text: string; /** Optional chip under the text. */ chip?: string }[]
}

/** Landing steps: one column per step, accent rule on top, title and text, no numbers. */
function SectionSteps({ items }: SectionStepsProps) {
  const desktop = useMinWidth(980)
  const columns = desktop ? Math.min(items.length, 5) : 1
  return (
    <Box tag="ol" margin={0} padding={0} listStyle="none" grid gridTemplateColumns={`repeat(${columns}, minmax(0, 1fr))`} columnGap={32} rowGap={24}>
      {items.map((item) => (
        <Box tag="li" key={item.title} display="flex" flexDirection="column" gap={12} paddingTop={20} borderTopWidth={6} borderStyle="solid" borderTopColor={tokens['accent.default']} minWidth={0}>
          <Text tag="h3" display="block" margin={0} fontSize={24} fontWeight={600} letterSpacing={-0.48} lineHeightRatio={1.1} color={tokens['text.primary']}>
            {item.title}
          </Text>
          <Text tag="p" display="block" margin={0} fontSize={17} lineHeightRatio={1.6} color={tokens['text.primary']}>
            {item.text}
          </Text>
          {item.chip && (
            <Box display="flex">
              <Chip mono>{item.chip}</Chip>
            </Box>
          )}
        </Box>
      ))}
    </Box>
  )
}

type SectionBenefitsProps = {
  items: readonly { title: string; text: string }[]
  /** On a color band: text at 90% white. */
  inverse?: boolean
}

/** Landing benefits: three columns of title and text. */
function SectionBenefits({ items, inverse }: SectionBenefitsProps) {
  const desktop = useMinWidth(980)
  const tablet = useMinWidth(720)
  const columns = desktop ? 3 : tablet ? 2 : 1
  const ink = inverse ? 'rgba(255,255,255,0.9)' : tokens['text.primary']
  return (
    <Box tag="ul" margin={0} padding={0} listStyle="none" grid gridTemplateColumns={`repeat(${columns}, minmax(0, 1fr))`} columnGap={40} rowGap={tablet ? 56 : 32}>
      {items.map((item) => (
        <Box tag="li" key={item.title} minWidth={0}>
          <Text tag="h3" display="block" margin={0} fontSize={24} fontWeight={600} letterSpacing={-0.48} lineHeightRatio={1.2} color={ink}>
            {item.title}
          </Text>
          <Text tag="p" display="block" margin={0} marginTop={12} fontSize={17} lineHeightRatio={1.6} color={ink}>
            {item.text}
          </Text>
        </Box>
      ))}
    </Box>
  )
}

type SectionDotsProps = { items: readonly string[] }

/** Problem list: a lilac dot before each sentence. */
function SectionDots({ items }: SectionDotsProps) {
  return (
    <Box tag="ul" margin={0} padding={0} listStyle="none" display="flex" flexDirection="column" gap={14}>
      {items.map((item) => (
        <Box tag="li" key={item} display="flex" alignItems="baseline" gap={14}>
          <Box aria-hidden width={10} height={10} circle flexShrink={0} backgroundColor={tokens['field.lilac']} />
          <Text fontSize={17} lineHeightRatio={1.4} color={tokens['text.primary']}>{item}</Text>
        </Box>
      ))}
    </Box>
  )
}

type FeatureMarker = 'orange' | 'yellow' | 'violet' | 'blue' | 'ink'

const MARKER = {
  orange: tokens['field.orange'],
  yellow: tokens['field.yellow'],
  violet: tokens['color.violet'],
  blue: tokens['accent.default'],
  ink: tokens['text.primary'],
} as const

type SectionFeaturesProps = { items: readonly { title: string; text: string; marker: FeatureMarker }[] }

/** Feature list: a colored square marker, a 20px title and a body. */
function SectionFeatures({ items }: SectionFeaturesProps) {
  const tablet = useMinWidth(720)
  return (
    <Box tag="ul" margin={0} padding={0} listStyle="none" display="flex" flexDirection="column">
      {items.map((item) => (
        <Box tag="li" key={item.title} display="flex" gap={16} paddingVertical={11}>
          <Box aria-hidden width={16} height={16} borderRadius={4} flexShrink={0} marginTop={4} backgroundColor={MARKER[item.marker]} />
          <Box display="flex" flexDirection="column" gap={4}>
            <Text fontSize={20} fontWeight={600} letterSpacing={-0.24} color={tokens['text.primary']}>{item.title}</Text>
            <Text fontSize={tablet ? 17 : 16} lineHeightRatio={1.6} color={tokens['text.primary']}>{item.text}</Text>
          </Box>
        </Box>
      ))}
    </Box>
  )
}

type SectionTilesProps = { items: readonly { title: string; text: string; tone: 'blue' | 'violet' | 'white' }[] }

/** Implementation tiles: the first, wide one in blue; the optional ones in white. */
function SectionTiles({ items }: SectionTilesProps) {
  const desktop = useMinWidth(980)
  return (
    <Box tag="ol" margin={0} padding={0} listStyle="none" grid gridTemplateColumns={desktop ? 'minmax(0, 2fr) repeat(4, minmax(0, 1fr))' : 'minmax(0, 1fr)'} gap={12}>
      {items.map((item, index) => {
        const first = index === 0
        const ink = item.tone === 'white' ? tokens['color.on-field'] : tokens['text.onAccent']
        const background = item.tone === 'blue' ? tokens['accent.default'] : item.tone === 'violet' ? tokens['color.accent-indigo'] : tokens['surface.page']
        return (
          <Box tag="li" key={item.title} display="flex" flexDirection="column" justifyContent={first ? 'flex-end' : 'flex-start'} gap={first ? 10 : 8} padding={first ? 28 : 20} borderRadius={20} backgroundColor={background} color={ink}>
            <Text fontSize={first ? 24 : 17} fontWeight={600} letterSpacing={-0.2} lineHeightRatio={1.2}>{item.title}</Text>
            <Text fontSize={first ? 17 : 15} lineHeightRatio={1.5} color={item.tone === 'white' ? tokens['text.secondary'] : ink}>{item.text}</Text>
          </Box>
        )
      })}
    </Box>
  )
}

type SectionResultProps = {
  lead: string
  children: string
  /** The mascot in front of the line, when it closes "How it works". */
  mascot?: boolean
  maxWidth?: number
}

/** The result line: "El resultado:" in 600 followed by the sentence. */
function SectionResult({ lead, children, mascot, maxWidth = 960 }: SectionResultProps) {
  const tablet = useMinWidth(720)
  return (
    <Box display="flex" alignItems="center" gap={20} maxWidth={maxWidth}>
      {mascot && (
        <Box flexShrink={0}>
          <KairoCharacter size={64} />
        </Box>
      )}
      <Text tag="p" display="block" margin={0} fontSize={tablet ? 24 : 19} lineHeightRatio={1.35} letterSpacing={-0.015 * (tablet ? 24 : 19)} color={tokens['text.primary']}>
        <Text fontWeight={600}>{lead}</Text> {children}
      </Text>
    </Box>
  )
}

/** Mascot note: a white card with the mascot and one sentence, next to a product frame. */
function MascotNote({ lead, children }: { lead: string; children: string }) {
  return (
    <Box display="flex" alignItems="center" gap={18} paddingVertical={20} paddingHorizontal={24} borderRadius={22} backgroundColor={tokens['surface.page']} color={tokens['color.on-field']}>
      <Box flexShrink={0}>
        <KairoCharacter size={68} />
      </Box>
      <Text tag="p" display="block" margin={0} fontSize={17} lineHeightRatio={1.5}>
        <Text fontWeight={600}>{lead}</Text> {children}
      </Text>
    </Box>
  )
}

/** Closing button (`.ctab`): a 64px white pill with a violet circle and an arrow. */
function ClosingButton({ children, onPress, compact }: { children: string; onPress: () => void; compact?: boolean }) {
  const tablet = useMinWidth(720)
  return (
    <Pressable
      display="inline-flex"
      alignItems="center"
      justifyContent="space-between"
      gap={tablet ? 18 : 12}
      height={tablet ? (compact ? 60 : 64) : undefined}
      minHeight={tablet ? undefined : 60}
      paddingVertical={tablet ? 0 : 8}
      paddingLeft={tablet ? 28 : 22}
      paddingRight={tablet ? 10 : 8}
      borderRadius={999}
      backgroundColor={tokens['text.onAccent']}
      color={tokens['color.on-field']}
      fontSize={tablet ? 17 : 16}
      fontWeight={600}
      whiteSpace={tablet ? 'nowrap' : 'normal'}
      textAlign="left"
      onPress={onPress}
    >
      {children}
      <Box aria-hidden display="inline-flex" alignItems="center" justifyContent="center" width={44} height={44} circle flexShrink={0} backgroundColor={tokens['color.accent-indigo']}>
        <Icon name="arrow" size={16} color={tokens['text.onAccent']} />
      </Box>
    </Pressable>
  )
}

export { Section, SectionHeader, Highlight, ColorField, SectionSteps, SectionBenefits, SectionDots, SectionFeatures, SectionTiles, SectionResult, MascotNote, ClosingButton, GridBackground }
export type { SectionProps, SectionHeaderProps, HighlightProps, ColorFieldProps, SectionStepsProps, SectionBenefitsProps, SectionDotsProps, SectionFeaturesProps, SectionTilesProps, SectionResultProps }
