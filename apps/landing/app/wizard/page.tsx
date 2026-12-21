"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { getApiUrl } from "@/lib/api-config";
import { useTranslation } from "@/lib/i18n";
import { WizardTopBar } from "@/components/wizard-top-bar";
import { PermissionList, WizardConnect } from "@kairo/ui";

export default function WizardPage() {
  return (
    <Suspense>
      <ConnectStep />
    </Suspense>
  );
}

function ConnectStep() {
  const { t, locale } = useTranslation();
  const w = t.wizard;
  const [connecting, setConnecting] = useState(false);
  const denied = useSearchParams().get("error") === "access_denied";

  const handleConnect = () => {
    setConnecting(true);
    const apiUrl = getApiUrl();
    window.location.href = `${apiUrl}/bff/auth/google?locale=${encodeURIComponent(locale)}`;
  };

  const preview = [
    { id: "1", subject: w.previewOneTitle, priority: "P1", age: "2m", category: { value: "billing", label: w.detect.categoryBilling.toLowerCase() }, confidence: 0.94 },
    { id: "2", subject: w.previewTwoTitle, priority: "P2", age: "11m", category: { value: "technical", label: w.detect.categoryTechnical.toLowerCase() }, confidence: 0.82 },
    { id: "3", subject: w.previewThreeTitle, priority: "P3", age: "1h", category: { value: "general", label: w.previewSupport }, confidence: 0.64 },
  ];

  return (
    <WizardConnect
      header={<WizardTopBar current="connect" />}
      title={w.connectTitle}
      body={w.connectSubtitle}
      connect={{ label: w.connectButton, onPress: handleConnect, loading: connecting, note: w.connectNote }}
      error={denied ? { title: w.deniedTitle, description: w.deniedDesc } : undefined}
      permissions={
        <PermissionList
          label={w.permsSummary}
          collapsed={{ icon: "lock", text: w.permsSummary, state: w.permsState }}
          requirementLabels={{ required: w.ruleRequired, optional: w.ruleOptional }}
          onChange={() => {}}
          items={[
            { id: "read", name: w.permReadName, description: w.permReadDesc, required: true, checked: true },
            { id: "classify", name: w.permClassifyName, description: w.permClassifyDesc, required: true, checked: true },
          ]}
        />
      }
      channelsNote={w.channelsNoted}
      preview={{ asideLabel: w.previewAside, title: w.previewTitle, listLabel: w.previewList, rows: preview, confidenceLabel: w.confidenceLabel, note: w.previewNote }}
    />
  );
}
