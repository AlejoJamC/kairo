import type { ReactNode } from 'react'
import { useKeyboardCommands } from './lib/keyboard-commands'
import { Box } from './layout'
import { Button } from './button'
import { Callout } from './callout'
import { Icon } from './icon'
import { Kbd } from './kbd'
import { Text } from './layout'
import { tokens } from '@kairo/tokens'
import { WizardAsideTitle, WizardIntro, WizardLayout, WizardTicketList, type WizardTicket } from './lib/wizard-layout'

// Wizard step 3, Personalize (optional): what the company does, so the
// classification reads each email the way that business would, and the
// initial rules. Saving or skipping both open Triage.

type WizardShortcut = { keys: readonly string[]; label: string }

type WizardCompleteProps = {
  /** The WizardHeader with the stepper on step 3. */
  header: ReactNode
  title: string
  body: string
  /** The Fields of the form. */
  form: ReactNode
  /** Shown above the actions when saving fails. */
  error?: string
  save: { label: string; loadingLabel: string; onPress: () => void; loading?: boolean; disabled?: boolean }
  skip: { label: string; onPress: () => void; disabled?: boolean }
  /** A collapsed PermissionList in rules mode. */
  rules: ReactNode
  aside: {
    label: string
    queueTitle: string
    rows: readonly WizardTicket[]
    confidenceLabel: string
    shortcutsTitle: string
    shortcuts: readonly WizardShortcut[]
  }
}

function WizardComplete({ header, title, body, form, error, save, skip, rules, aside }: WizardCompleteProps) {
  const keyboard = useKeyboardCommands()
  return (
    <WizardLayout
      header={header}
      asideLabel={aside.label}
      aside={
        <>
          {aside.rows.length > 0 && (
            <>
              <WizardAsideTitle>{aside.queueTitle}</WizardAsideTitle>
              <WizardTicketList label={aside.queueTitle} rows={aside.rows} confidenceLabel={aside.confidenceLabel} />
            </>
          )}
          {keyboard && (
            <>
              <WizardAsideTitle spaced={aside.rows.length > 0}>{aside.shortcutsTitle}</WizardAsideTitle>
              <Box tag="ul" margin={0} padding={0} listStyle="none" display="flex" flexWrap="wrap" columnGap={24} rowGap={12}>
                {aside.shortcuts.map((shortcut) => (
                  <Box key={shortcut.label} tag="li" display="inline-flex" alignItems="center" gap={6}>
                    {shortcut.keys.map((key) => (
                      <Kbd key={key} size="lg">
                        {key}
                      </Kbd>
                    ))}
                    <Text fontSize={15} color={tokens['text.onAccent']}>
                      {shortcut.label}
                    </Text>
                  </Box>
                ))}
              </Box>
            </>
          )}
        </>
      }
    >
      <WizardIntro title={title} body={body} />
      {form}
      {error && (
        <Callout tone="error" size="lg" icon={<Icon name="alert" size={16} />}>
          {error}
        </Callout>
      )}
      <Box display="flex" flexWrap="wrap" alignItems="center" gap={16}>
        <Button variant="primary" size="webXl" disabled={save.disabled} loading={save.loading} loadingLabel={save.loadingLabel} iconEnd={<Icon name="right" size={15} color="currentColor" />} onPress={save.onPress}>
          {save.label}
        </Button>
        <Button variant="link" size="web" disabled={skip.disabled || save.loading} onPress={skip.onPress}>
          {skip.label}
        </Button>
      </Box>
      {rules}
    </WizardLayout>
  )
}

export { WizardComplete }
export type { WizardCompleteProps, WizardShortcut }
