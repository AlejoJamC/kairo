"use client";

import { useRouter } from "next/navigation";
import { KairoMark, Stepper, Text, WizardHeader } from "@kairo/ui";
import { AppLink } from "@/components/app-link";
import { LangToggle } from "@/components/lang-toggle";
import { useTranslation } from "@/lib/i18n";
import { useMinWidth } from "@/lib/hooks/useMinWidth";

/** The header of the three wizard steps: brand, progress and the way out. */
export function WizardTopBar({ current }: { current: "connect" | "detect" | "triage" }) {
  const { t } = useTranslation();
  const router = useRouter();
  const wide = useMinWidth(720, true);

  return (
    <WizardHeader
      brand={
        <AppLink href="/" aria-label={t.wizard.homeLabel} display="inline-flex" alignItems="center" gap={8}>
          <KairoMark size={24} />
          <Text fontSize={20} fontWeight={600} letterSpacing={-0.8} lineHeightRatio={1} color="var(--kairo-color-text)">
            Kairo
          </Text>
        </AppLink>
      }
      stepper={
        <Stepper
          label={t.wizard.stepperLabel}
          current={current}
          doneLabel={t.wizard.stepDone}
          compact={!wide}
          steps={[
            { id: "connect", label: t.wizard.stepConnect },
            { id: "detect", label: t.wizard.stepDetect },
            { id: "triage", label: t.wizard.stepTriage },
          ]}
        />
      }
      // The approved mobile header has room for the brand, the dots and the way out only.
      language={wide ? <LangToggle /> : undefined}
      exit={{ label: t.wizard.exitSetup, onPress: () => router.push("/") }}
    />
  );
}
