import type { ReactNode } from 'react'
import { Box } from './layout'
import { Button } from './button'
import { Callout } from './callout'
import { Icon } from './icon'
import { WizardAsideTitle, WizardIntro, WizardLayout, WizardNote, WizardTicketList, type WizardTicket } from './lib/wizard-layout'

// Wizard step 1, Connect: the one action that links the mailbox, what Google
// will be asked for and a preview of the queue the account will get.

type WizardConnectProps = {
  /** The WizardHeader with the stepper on step 1. */
  header: ReactNode
  title: string
  body: string
  connect: {
    label: string
    onPress: () => void
    /** The provider is opening: the button is disabled and busy. */
    loading?: boolean
    /** Under the button: what Kairo does and does not do with the mail. */
    note: string
  }
  /** The connection failed or was declined. */
  error?: { title: string; description: string }
  /** A collapsed PermissionList. */
  permissions: ReactNode
  /** Channels that are not available yet. */
  channelsNote: string
  preview: {
    asideLabel: string
    title: string
    listLabel: string
    rows: readonly WizardTicket[]
    confidenceLabel: string
    note: string
  }
}

function WizardConnect({ header, title, body, connect, error, permissions, channelsNote, preview }: WizardConnectProps) {
  return (
    <WizardLayout
      header={header}
      asideLabel={preview.asideLabel}
      aside={
        <>
          <WizardAsideTitle>{preview.title}</WizardAsideTitle>
          <WizardTicketList label={preview.listLabel} rows={preview.rows} confidenceLabel={preview.confidenceLabel} />
          <WizardNote onAccent>{preview.note}</WizardNote>
        </>
      }
    >
      <WizardIntro title={title} body={body} />
      <Box display="flex" flexDirection="column" gap={16}>
        {error && (
          <Callout tone="error" size="lg" icon={<Icon name="alert" size={16} />}>
            <strong>{error.title}</strong> {error.description}
          </Callout>
        )}
        <Box alignSelf="flex-start">
          <Button variant="primary" size="webXl" loading={connect.loading} icon={<Icon name="mail" size={16} color="currentColor" />} onPress={connect.onPress}>
            {connect.label}
          </Button>
        </Box>
        <WizardNote>{connect.note}</WizardNote>
      </Box>
      {permissions}
      <WizardNote>{channelsNote}</WizardNote>
    </WizardLayout>
  )
}

export { WizardConnect }
export type { WizardConnectProps }
