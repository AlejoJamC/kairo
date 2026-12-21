import type { ReactNode } from 'react'
import { tokens } from '@kairo/tokens'
import { Chip } from './chip'
import { Box, Text } from './layout'
import { useMinWidth } from './lib/use-min-width'

// Anatomy of a public web section: container, vertical rhythm, header and
// alternating backgrounds. The grid background is decorative.

type SectionProps = {
  /** Background: page and sidebar alternate; one dark band per page. */
  surface?: 'page' | 'sidebar' | 'inverse'
  /** Narrow container (960px) for text-heavy sections. */
  narrow?: boolean
  /** First section of a page has no top border. */
  first?: boolean
  /** Masked grid, only in hero, final CTA, auth and wizard. */
  grid?: boolean
  id?: string
  children: ReactNode
}

const BACKGROUND = {
  page: tokens['surface.page'],
  sidebar: tokens['surface.sidebar'],
  inverse: tokens['surface.inverse'],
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

function Section({ surface = 'page', narrow, first, grid, id, children }: SectionProps) {
  const tablet = useMinWidth(720)
  return (
    <Box
      tag="section"
      id={id}
      position="relative"
      paddingVertical={tablet ? 96 : 64}
      backgroundColor={BACKGROUND[surface]}
      borderTopWidth={first ? 0 : 1}
      borderStyle="solid"
      borderTopColor={tokens['border.default']}
      overflow="hidden"
    >
      {grid && <GridBackground />}
      <Box position="relative" maxWidth={narrow ? 960 : 1200} marginHorizontal="auto" paddingHorizontal={tablet ? 32 : 16}>
        {children}
      </Box>
    </Box>
  )
}

type SectionHeaderProps = {
  /** Numbered eyebrow, for example "01 · Triage". */
  eyebrow?: string
  title: string
  body?: string
  /** Heading level. */
  level?: 'h1' | 'h2'
  inverse?: boolean
}

function SectionHeader({ eyebrow, title, body, level = 'h2', inverse }: SectionHeaderProps) {
  const tablet = useMinWidth(720)
  return (
    <Box marginBottom={tablet ? 56 : 32}>
      {eyebrow && (
        <Text tag="div" display="block" marginBottom={14} font="mono" fontSize={11.5} letterSpacing={0.7} textTransform="uppercase" color={inverse ? tokens['color.inverse-faint'] : tokens['text.tertiary']}>
          {eyebrow}
        </Text>
      )}
      <Text tag={level} display="block" margin={0} fontSize={tablet ? 44 : 30} fontWeight={600} letterSpacing={tablet ? -1.2 : -0.8} lineHeightRatio={1.08} color={inverse ? tokens['color.inverse-text'] : tokens['text.primary']}>
        {title}
      </Text>
      {body && (
        <Text tag="p" display="block" margin={0} marginTop={16} maxWidth={600} fontSize={tablet ? 17 : 16} lineHeightRatio={1.55} color={inverse ? tokens['color.inverse-faint'] : tokens['text.secondary']}>
          {body}
        </Text>
      )}
    </Box>
  )
}

type SectionStepsProps = {
  items: readonly { title: string; text: string; /** Optional chip under the text. */ chip?: string }[]
}

/** Landing steps: one column per step, accent rule on top, title and text, no numbers. */
function SectionSteps({ items }: SectionStepsProps) {
  const desktop = useMinWidth(980)
  const tablet = useMinWidth(720)
  const columns = desktop ? Math.min(items.length, 5) : tablet ? 2 : 1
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

export { Section, SectionHeader, SectionSteps, SectionBenefits, GridBackground }
export type { SectionProps, SectionHeaderProps, SectionStepsProps, SectionBenefitsProps }
