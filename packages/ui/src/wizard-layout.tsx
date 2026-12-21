import type { ReactNode } from 'react'
import { tokens } from '@kairo/tokens'
import { Box, Text } from './layout'
import { domProps } from './lib/dom-props'
import { px } from './lib/units'
import { useMinWidth } from './lib/use-min-width'
import { KairoCharacter } from './kairo-character'
import { ProductFrame } from './product-frame'
import { TicketRow } from './ticket-row'

// The one template of the three onboarding steps: a 72px header, a main column
// aligned to the top and, from 980px, an accent panel with a preview. The
// panel repeats information and has no actions of its own.

type WizardLayoutProps = {
  /** The WizardHeader with the stepper. */
  header: ReactNode
  /** Preview panel; hidden below 980px. */
  aside?: ReactNode
  /** Names the panel for assistive technology. */
  asideLabel?: string
  children: ReactNode
}

function WizardLayout({ header, aside, asideLabel, children }: WizardLayoutProps) {
  const wide = useMinWidth(980)
  const roomy = useMinWidth(720)
  return (
    <Box
      minHeight="100vh"
      display="flex"
      flexDirection="column"
      backgroundColor={tokens['surface.page']}
      color={tokens['text.primary']}
      {...domProps({ style: { fontVariantNumeric: 'tabular-nums' } })}
    >
      {header}
      <Box flexGrow={1} flexShrink={1} flexBasis="0%" grid gridTemplateColumns={aside && wide ? 'minmax(0, 1fr) minmax(360px, 520px)' : 'minmax(0, 1fr)'} alignItems="stretch">
        <Box tag="main" display="flex" justifyContent="center" alignItems="flex-start" paddingVertical={roomy ? 72 : 40} paddingHorizontal={roomy ? 48 : 16} minWidth={0}>
          <Box width="100%" maxWidth={600} display="flex" flexDirection="column" gap={32}>
            {children}
          </Box>
        </Box>
        {aside && wide && (
          <Box tag="aside" aria-label={asideLabel} display="flex" paddingTop={24} paddingRight={24} paddingBottom={24} paddingLeft={0} minWidth={0}>
            <Box
              position="relative"
              width="100%"
              display="flex"
              flexDirection="column"
              alignItems="stretch"
              gap={16}
              paddingVertical={48}
              paddingHorizontal={40}
              borderRadius={px(tokens['radius.stage'])}
              backgroundColor={tokens['accent.default']}
              color={tokens['text.onAccent']}
            >
              {aside}
              <Box aria-hidden position="absolute" right={32} bottom={32} pointerEvents="none">
                <KairoCharacter limbs size={160} />
              </Box>
            </Box>
          </Box>
        )}
      </Box>
    </Box>
  )
}

type WizardIntroProps = {
  title: string
  body: string
  /** A line under the body, for example the connected mailbox. */
  note?: string
  /** Announces changes of the title and body (the scan finishing). */
  live?: boolean
}

function WizardIntro({ title, body, note, live }: WizardIntroProps) {
  const roomy = useMinWidth(720)
  return (
    <Box display="flex" flexDirection="column" gap={16} aria-live={live ? 'polite' : undefined}>
      <Text tag="h1" display="block" margin={0} fontSize={roomy ? 56 : 36} lineHeightRatio={roomy ? 1.02 : 1.05} fontWeight={600} letterSpacing={roomy ? -2.24 : -1.44} color={tokens['text.primary']}>
        {title}
      </Text>
      <Text tag="p" display="block" margin={0} fontSize={roomy ? 17 : 16} lineHeightRatio={1.6} color={tokens['text.primary']}>
        {body}
      </Text>
      {note && <WizardNote>{note}</WizardNote>}
    </Box>
  )
}

/** A 15px muted line of the main column. */
function WizardNote({ children, onAccent }: { children: ReactNode; onAccent?: boolean }) {
  return (
    <Text tag="p" display="block" margin={0} fontSize={15} lineHeightRatio={1.5} color={onAccent ? tokens['text.onAccent'] : tokens['text.secondary']}>
      {children}
    </Text>
  )
}

/** The 17px title of a block inside the accent panel. */
function WizardAsideTitle({ children, spaced }: { children: ReactNode; spaced?: boolean }) {
  return (
    <Text tag="h2" display="block" margin={0} marginTop={spaced ? 16 : 0} fontSize={17} fontWeight={600} lineHeightRatio={1.3} color={tokens['text.onAccent']}>
      {children}
    </Text>
  )
}

type WizardTicket = {
  id: string
  subject: string
  priority: string | null | undefined
  age?: string
  category?: { value: string; label: string }
  confidence?: number | null
}

type WizardTicketListProps = {
  /** Names the list. */
  label: string
  rows: readonly WizardTicket[]
  confidenceLabel: string
  /** Rows enter with a fade as they are classified. */
  entering?: boolean
  /** The card keeps this height while it is still empty. */
  minHeight?: number
}

/** The white card of compact ticket rows that sticks out of the accent panel. */
function WizardTicketList({ label, rows, confidenceLabel, entering, minHeight }: WizardTicketListProps) {
  return (
    <ProductFrame bare minHeight={minHeight}>
      <Box tag="ul" aria-label={label} margin={0} padding={0} listStyle="none" display="flex" flexDirection="column" gap={2}>
        {rows.map((row) => (
          <TicketRow
            key={row.id}
            variant="compact"
            entering={entering}
            subject={row.subject}
            priority={row.priority}
            age={row.age}
            category={row.category}
            confidence={row.confidence}
            confidenceLabel={confidenceLabel}
          />
        ))}
      </Box>
    </ProductFrame>
  )
}

export { WizardLayout, WizardIntro, WizardNote, WizardAsideTitle, WizardTicketList }
export type { WizardLayoutProps, WizardIntroProps, WizardTicket, WizardTicketListProps }
