"use client";

import { useState } from "react";
import { useClassificationProgress } from "@/lib/hooks/useClassificationProgress";
import { useTranslation } from "@/lib/i18n";
import { WizardTopBar } from "@/components/wizard-top-bar";
import { OnboardingSettingsFields } from "@/components/onboarding-settings-fields";
import { categoryNames, toWizardTickets } from "@/lib/wizard-tickets";
import type { OnboardingSettings } from "@/lib/onboarding-settings";
import { Field, FieldInput, PermissionList, WizardComplete } from "@kairo/ui";

interface TriageStepProps {
  /** Saves what was chosen and opens Triage. */
  onOpen: () => void;
  /** Opens Triage keeping the defaults. */
  onSkip: () => void;
  saving: boolean;
  error: string | null;
  /** The account has no name yet: ask for it before opening Triage. */
  askName: boolean;
  companyName: string;
  onCompanyName: (value: string) => void;
  settings: OnboardingSettings;
  onSettings: (settings: OnboardingSettings) => void;
}

/** Last wizard step: the optional business context and the initial rules, with the first of the queue beside them. */
export function TriageStep({ onOpen, onSkip, saving, error, askName, companyName, onCompanyName, settings, onSettings }: TriageStepProps) {
  const { t } = useTranslation();
  const { data } = useClassificationProgress();
  const w = t.wizard;
  const [rules, setRules] = useState({ classify: true, spam: true, paid: false, drafts: false });

  const ruleRows = [
    { id: "classify", name: w.triageAutoClassify, description: w.triageAutoClassifyDesc },
    { id: "spam", name: w.triageAutoResolveSpam, description: w.triageAutoResolveSpamDesc },
    { id: "paid", name: w.triagePriorityPro, description: w.triagePriorityProDesc },
    { id: "drafts", name: w.permDraftName, description: w.permDraftDesc },
  ] as const;
  const active = ruleRows.filter((rule) => rules[rule.id]).length;
  const missingName = !companyName.trim();

  return (
    <WizardComplete
      header={<WizardTopBar current="triage" />}
      title={w.triageTitle}
      body={w.triageBody}
      form={
        <>
          {askName && (
            <Field label={w.companyLabel} size="webLg">
              <FieldInput value={companyName} onChangeText={onCompanyName} placeholder={w.companyPlaceholder} autoComplete="organization" />
            </Field>
          )}
          <OnboardingSettingsFields settings={settings} onChange={onSettings} disabled={saving} />
        </>
      }
      error={error ?? undefined}
      save={{ label: w.openTriage, loadingLabel: w.saving, onPress: onOpen, loading: saving, disabled: missingName }}
      skip={{ label: w.skipForNow, onPress: onSkip, disabled: missingName }}
      rules={
        <PermissionList
          label={w.rulesLabel}
          collapsed={{ icon: "settings", text: w.rulesLabel, state: w.rulesState.replace("{n}", String(active)).replace("{m}", String(ruleRows.length)) }}
          onChange={(id, checked) => setRules((current) => ({ ...current, [id]: checked }))}
          items={ruleRows.map((rule) => ({ id: rule.id, name: rule.name, description: rule.description, checked: rules[rule.id] }))}
        />
      }
      aside={{
        label: w.summaryAside,
        queueTitle: w.summaryFirst,
        rows: data ? toWizardTickets(data.recent.slice(0, 3), categoryNames(w)) : [],
        confidenceLabel: w.confidenceLabel,
        shortcutsTitle: w.summaryShortcuts,
        shortcuts: [
          { keys: ["J", "K"], label: w.shortcutNavigate },
          { keys: ["A"], label: w.shortcutAcknowledge },
          { keys: ["⌘K"], label: w.shortcutCommands },
        ],
      }}
    />
  );
}
