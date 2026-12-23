import { useEffect } from 'react'
import { tokens } from '@kairo/tokens'
import { Icon } from './icon'
import { Box, Text } from './layout'
import { ensureMotionStyles } from './lib/motion-css'
import { px } from './lib/units'

// Frequently asked questions. Native disclosure (<details>): no script needed.
// Each question is a block on the sidebar surface; the plus rotates 45° when open.

type FaqItem = { id: string; question: string; answer: string }

type FaqProps = {
  items: readonly FaqItem[]
  /** The first question starts open. */
  openFirst?: boolean
}

function Faq({ items, openFirst }: FaqProps) {
  useEffect(ensureMotionStyles, [])
  return (
    <Box>
      {items.map((item, index) => (
        <Box
          key={item.id}
          tag="details"
          open={openFirst && index === 0 ? true : undefined}
          className="kairo-ui-faq"
          marginBottom={8}
          paddingHorizontal={24}
          borderRadius={px(tokens['radius.card'])}
          backgroundColor={tokens['surface.sidebar']}
        >
          <Box
            tag="summary"
            display="flex"
            alignItems="center"
            justifyContent="space-between"
            gap={16}
            minHeight={72}
            cursor="pointer"
            listStyle="none"
          >
            <Text fontSize={17} fontWeight={500} color={tokens['text.primary']}>
              {item.question}
            </Text>
            <Icon name="plus" size={16} color={tokens['text.tertiary']} />
          </Box>
          <Text tag="p" display="block" margin={0} maxWidth={640} paddingBottom={24} fontSize={17} lineHeightRatio={1.6} color={tokens['text.secondary']}>
            {item.answer}
          </Text>
        </Box>
      ))}
    </Box>
  )
}

export { Faq }
export type { FaqProps, FaqItem }
