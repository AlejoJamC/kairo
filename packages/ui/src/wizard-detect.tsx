import type { ReactNode } from 'react'
import { Box } from './layout'
import { Button } from './button'
import { Callout } from './callout'
import { CategoryChip } from './category-chip'
import { Icon } from './icon'
import { KpiStrip, type KpiItem } from './kpi-strip'
import { ProgressBar } from './progress-bar'
import { WizardAsideTitle, WizardIntro, WizardLayout, WizardTicketList, type WizardTicket } from './lib/wizard-layout'

// Wizard step 2, Detect: the first scan of the mailbox. The bar, the figures and
// the rows grow while it runs; the action waits until Triage can be opened.

type WizardDetectCategory = { id: string; label: string; count: number }

type WizardDetectProps = {
  /** The WizardHeader with the stepper on step 2. */
  header: ReactNode
  title: string
  body: string
  /** The connected mailbox. */
  mailbox?: string
  progress: {
    /** 0 to 1. */
    value: number
    label: string
    /** "classifying…" while it runs. */
    status: string
    /** "complete" once it finished. */
    doneStatus: string
    done: boolean
  }
  stats: readonly KpiItem[]
  /** Triage can be opened: the scan reached its threshold or finished. */
  canContinue: boolean
  /** Reads while the action waits: "Classifying…". */
  waitingLabel: string
  continueLabel: string
  onContinue: () => void
  /** The optional last step; the link shows with the action. */
  personalize?: { label: string; onPress: () => void }
  /** The scan could not report or failed: what happened and how to go on. */
  failure?: { title: string; description: string; retryLabel: string; onRetry: () => void }
  aside: {
    label: string
    recentTitle: string
    recent: readonly WizardTicket[]
    confidenceLabel: string
    categoriesTitle: string
    categories: readonly WizardDetectCategory[]
  }
}

function WizardDetect({ header, title, body, mailbox, progress, stats, canContinue, waitingLabel, continueLabel, onContinue, personalize, failure, aside }: WizardDetectProps) {
  return (
    <WizardLayout
      header={header}
      asideLabel={aside.label}
      aside={
        <>
          <WizardAsideTitle>{aside.recentTitle}</WizardAsideTitle>
          <WizardTicketList label={aside.recentTitle} rows={aside.recent} confidenceLabel={aside.confidenceLabel} entering minHeight={196} />
          <WizardAsideTitle spaced>{aside.categoriesTitle}</WizardAsideTitle>
          <Box tag="ul" margin={0} padding={0} listStyle="none" display="flex" flexWrap="wrap" gap={6}>
            {aside.categories.map((category) => (
              <Box key={category.id} tag="li">
                <CategoryChip scale="category" value={category.id} label={category.label} count={category.count} />
              </Box>
            ))}
          </Box>
        </>
      }
    >
      <WizardIntro title={title} body={body} note={mailbox} live />
      {failure ? (
        <Callout tone="error" size="lg" icon={<Icon name="alert" size={16} />}>
          <strong>{failure.title}</strong> {failure.description}
        </Callout>
      ) : (
        <ProgressBar variant="web" value={progress.value} label={progress.label} status={progress.done ? progress.doneStatus : progress.status} done={progress.done} running={!progress.done} />
      )}
      <KpiStrip variant="web" items={stats} />
      <Box display="flex" flexWrap="wrap" alignItems="center" gap={16}>
        {canContinue ? (
          <>
            <Button variant="primary" size="webXl" iconEnd={<Icon name="right" size={15} color="currentColor" />} onPress={onContinue}>
              {continueLabel}
            </Button>
            {failure ? (
              <Button variant="ghost" size="web" icon={<Icon name="refresh" size={14} />} onPress={failure.onRetry}>
                {failure.retryLabel}
              </Button>
            ) : (
              personalize && (
                <Button variant="link" size="web" onPress={personalize.onPress}>
                  {personalize.label}
                </Button>
              )
            )}
          </>
        ) : (
          <Button variant="primary" size="webXl" disabled loading loadingLabel={waitingLabel}>
            {continueLabel}
          </Button>
        )}
      </Box>
    </WizardLayout>
  )
}

export { WizardDetect }
export type { WizardDetectProps, WizardDetectCategory }
