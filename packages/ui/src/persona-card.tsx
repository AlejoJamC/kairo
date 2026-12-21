import { tokens } from '@kairo/tokens'
import { Box, Text } from './layout'
import { useMinWidth } from './lib/use-min-width'

// One role that uses Kairo, with its facts in pairs. They come in twos: the
// light card for who buys and the inverted one for who answers all day.

type PersonaCardProps = {
  /** The role said in one sentence. */
  title: string
  /** The facts as term and detail pairs. */
  items: readonly { term: string; detail: string }[]
  /** Inverted: `text.primary` background with `surface.page` text. */
  inverted?: boolean
}

function PersonaCard({ title, items, inverted }: PersonaCardProps) {
  const tablet = useMinWidth(720)
  const ink = inverted ? tokens['surface.page'] : tokens['text.primary']
  return (
    <Box
      tag="article"
      display="flex"
      flexDirection="column"
      gap={18}
      padding={32}
      borderRadius={12}
      backgroundColor={inverted ? tokens['text.primary'] : tokens['surface.sidebar']}
      color={ink}
    >
      <Text tag="h3" display="block" margin={0} fontSize={24} fontWeight={600} letterSpacing={-0.48} lineHeightRatio={1.1}>
        {title}
      </Text>
      <Box tag="dl" margin={0} grid gridTemplateColumns={tablet ? '9em minmax(0, 1fr)' : 'minmax(0, 1fr)'} columnGap={16} rowGap={tablet ? 12 : 2} fontSize={15} lineHeightRatio={1.5}>
        {items.map((item) => (
          <PersonaPair key={item.term} term={item.term} detail={item.detail} inverted={inverted} tablet={tablet} />
        ))}
      </Box>
    </Box>
  )
}

function PersonaPair({ term, detail, inverted, tablet }: { term: string; detail: string; inverted?: boolean; tablet: boolean }) {
  return (
    <>
      <Text tag="dt" display="block" fontWeight={600} color={inverted ? 'inherit' : tokens['text.secondary']} opacity={inverted ? 0.7 : 1}>
        {term}
      </Text>
      <Text tag="dd" display="block" margin={0} marginBottom={tablet ? 0 : 12}>
        {detail}
      </Text>
    </>
  )
}

export { PersonaCard }
export type { PersonaCardProps }
