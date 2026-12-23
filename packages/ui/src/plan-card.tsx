import { tokens } from '@kairo/tokens'
import { Button } from './button'
import { Icon } from './icon'
import { Box, Text } from './layout'
import { px } from './lib/units'

// One pricing plan. The recommended plan is inverted (ink background) with a
// primary CTA; only one plan is recommended. The custom plan shows a word
// instead of a figure. The caller supplies names, prices and inclusions.

type PlanCardProps = {
  name: string
  description: string
  /** "$49" or, for the custom plan, a text such as "Custom". */
  price: string
  /** "/ month". */
  period?: string
  recommended?: boolean
  custom?: boolean
  recommendedLabel?: string
  cta: { label: string; onPress: () => void }
  features: readonly string[]
}

function PlanCard({ name, description, price, period, recommended, custom, recommendedLabel, cta, features }: PlanCardProps) {
  const ink = recommended ? tokens['surface.page'] : tokens['text.primary']
  const muted = recommended ? tokens['surface.page'] : tokens['text.secondary']
  const dim = recommended ? 0.72 : 1
  return (
    <Box
      tag="article"
      padding={32}
      display="flex"
      flexDirection="column"
      gap={24}
      borderRadius={px(tokens['radius.card'])}
      backgroundColor={recommended ? tokens['text.primary'] : tokens['surface.sidebar']}
    >
      <Box display="flex" flexDirection="column" gap={8}>
        <Box display="flex" alignItems="center" justifyContent="space-between" gap={8}>
          <Text tag="h2" display="block" margin={0} fontSize={24} lineHeightRatio={1.1} letterSpacing={-0.48} fontWeight={600} color={ink}>
            {name}
          </Text>
          {recommended && recommendedLabel && (
            <Text display="inline-flex" alignItems="center" height={26} paddingHorizontal={12} borderRadius={999} fontSize={13} backgroundColor={tokens['accent.default']} color={tokens['text.onAccent']}>
              {recommendedLabel}
            </Text>
          )}
        </Box>
        <Text tag="p" display="block" margin={0} fontSize={17} lineHeightRatio={1.5} color={muted} opacity={dim}>
          {description}
        </Text>
      </Box>
      <Box display="flex" alignItems="baseline" flexWrap="wrap" gap={8}>
        <Text fontSize={custom ? 24 : 56} lineHeight={custom ? 56 : undefined} lineHeightRatio={custom ? undefined : 1} letterSpacing={custom ? -0.48 : -2.24} fontWeight={600} color={ink}>
          {price}
        </Text>
        {period && !custom && (
          <Text fontSize={15} color={muted} opacity={dim}>
            {period}
          </Text>
        )}
      </Box>
      <Button variant={recommended ? 'primary' : 'white'} size="webXl" full onPress={cta.onPress}>
        {cta.label}
      </Button>
      <Box tag="ul" margin={0} padding={0} listStyle="none" display="flex" flexDirection="column" gap={12}>
        {features.map((feature) => (
          <Box key={feature} tag="li" display="flex" alignItems="flex-start" gap={10}>
            <Box flexShrink={0} marginTop={3}>
              <Icon name="check" size={16} strokeWidth={2.4} color={recommended ? tokens['accent.default'] : tokens['color.ok']} />
            </Box>
            <Text fontSize={15} lineHeightRatio={1.45} color={ink}>{feature}</Text>
          </Box>
        ))}
      </Box>
    </Box>
  )
}

export { PlanCard }
export type { PlanCardProps }
