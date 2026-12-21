"use client";

import { CLASSIFICATION_FAILED, useClassificationProgress } from "@/lib/hooks/useClassificationProgress";
import { useTranslation } from "@/lib/i18n";
import { WizardTopBar } from "@/components/wizard-top-bar";
import { categoryNames, toWizardTickets } from "@/lib/wizard-tickets";
import { WizardDetect } from "@kairo/ui";

interface DetectionStepProps {
  onContinue: () => void;
  /** The connected mailbox, shown under the title. */
  mailbox?: string;
  /** Opens the optional last step, where the industry and the business context are asked. */
  onPersonalize?: () => void;
}

export function DetectionStep({ onContinue, mailbox, onPersonalize }: DetectionStepProps) {
  const { t } = useTranslation();
  const w = t.wizard;
  const dt = w.detect;
  const { data, error, retry } = useClassificationProgress();

  // Two independent signals:
  //  - the live "classifying…" legend stays on until the pipeline truly finishes
  //    (status === "complete"). "idle" means the pipeline hasn't written any
  //    classified tickets yet (e.g. user navigated back while Inngest is still
  //    booting) — treat it as scanning so the UI never looks stuck with zeros.
  //  - Continue is enabled as soon as threshold_reached is true, while the scan
  //    keeps running, or when the progress cannot be read at all.
  const isDone = data?.status === "complete";
  const canContinue = Boolean(data?.threshold_reached) || isDone || !!error;
  const names = categoryNames(w);

  return (
    <WizardDetect
      header={<WizardTopBar current="detect" />}
      title={isDone ? w.detectDoneTitle : w.detectScanningTitle}
      body={isDone ? w.detectDoneNote : w.detectScanningNote}
      mailbox={mailbox ? w.mailboxConnected.replace("{mailbox}", mailbox) : undefined}
      progress={{
        value: data && data.messages_total > 0 ? data.messages_classified / data.messages_total : 0,
        label: dt.progressLabel,
        status: dt.progressStatus,
        doneStatus: dt.progressDone,
        done: Boolean(isDone),
      }}
      stats={[
        { label: dt.metricMails, value: data?.messages_total },
        { label: dt.metricTickets, value: data?.tickets_count },
        { label: dt.metricUrgent, value: data?.urgent_count, urgent: (data?.urgent_count ?? 0) > 0 },
      ]}
      canContinue={canContinue}
      waitingLabel={dt.classifying}
      continueLabel={dt.continue}
      onContinue={onContinue}
      personalize={onPersonalize ? { label: w.setup.personalize, onPress: onPersonalize } : undefined}
      failure={
        error
          ? error === CLASSIFICATION_FAILED
            ? { title: dt.failedTitle, description: dt.failedBody, retryLabel: dt.retry, onRetry: retry }
            : { title: dt.errorTitle, description: dt.errorBody, retryLabel: dt.retry, onRetry: retry }
          : undefined
      }
      aside={{
        label: w.detectAside,
        recentTitle: dt.recentTitle,
        recent: data ? toWizardTickets(data.recent.slice(0, 4), names) : [],
        confidenceLabel: w.confidenceLabel,
        categoriesTitle: dt.metricCategories,
        categories: data ? (Object.entries(data.categories) as Array<[keyof typeof names, number]>).map(([id, count]) => ({ id, label: names[id], count })) : [],
      }}
    />
  );
}
