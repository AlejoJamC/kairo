"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslation } from "@/lib/i18n";
import { useMinWidth } from "@/lib/hooks/useMinWidth";
import { AppLink } from "@/components/app-link";
import { Box, Faq, PlanCard, PricingTable, Section, SectionHeader, Segmented, Text, useFluidSize } from "@kairo/ui";

type Plan = {
  id: string;
  name: string;
  price: string;
  period?: string;
  blurb: string;
  cta: string;
  href: string;
  recommended?: boolean;
  custom?: boolean;
  features: string[];
};

export default function PricingPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const p = t.pricing;
  const [annual, setAnnual] = useState(true);
  const wide = useMinWidth(980, true);
  const tablet = useMinWidth(720, true);
  const title = useFluidSize(32, 4, 56);

  const plans: Plan[] = [
    { id: "free", name: p.plans.free.name, price: p.prices.free, period: p.forever, blurb: p.plans.free.blurb, cta: p.plans.free.cta, href: "/wizard", features: p.features.free },
    { id: "pro", name: p.plans.pro.name, price: annual ? "$49" : "$59", period: annual ? p.perMonthAnnual : p.perMonth, blurb: p.plans.pro.blurb, cta: p.plans.pro.cta, href: "/wizard", recommended: true, features: p.features.pro },
    { id: "scale", name: p.plans.scale.name, price: annual ? "$199" : "$249", period: annual ? p.perMonthAnnual : p.perMonth, blurb: p.plans.scale.blurb, cta: p.plans.scale.cta, href: "/wizard", features: p.features.scale },
    { id: "enterprise", name: p.plans.enterprise.name, price: p.prices.custom, blurb: p.plans.enterprise.blurb, cta: p.plans.enterprise.cta, href: "/#contacto", custom: true, features: p.features.enterprise },
  ];

  const c = p.table;
  const columns = wide ? "repeat(4, minmax(0, 1fr))" : tablet ? "repeat(2, minmax(0, 1fr))" : "minmax(0, 1fr)";

  return (
    <>
      <Section flat surface="sidebar" paddingTop={tablet ? 96 : 64} paddingBottom={64}>
        <Box display="flex" flexDirection="column" alignItems="flex-start" gap={20}>
          <Text tag="h1" display="block" margin={0} maxWidth={900} fontSize={tablet ? title : 29} fontWeight={600} lineHeightRatio={tablet ? 1.05 : 1.08} letterSpacing={-(tablet ? title : 29) * 0.034} color="var(--kairo-text-primary)">
            {p.heroTitle}
          </Text>
          <Text tag="p" display="block" margin={0} maxWidth={720} fontSize={tablet ? 20 : 19} lineHeightRatio={1.5} color="var(--kairo-text-primary)">
            {p.heroSubtitle}
          </Text>
          <Box marginTop={8}>
            <Segmented
              semantics="group"
              size="web"
              label={p.billingLabel}
              value={annual ? "annual" : "monthly"}
              onChange={(value) => setAnnual(value === "annual")}
              items={[
                { value: "annual", label: p.billingAnnual },
                { value: "monthly", label: p.billingMonthly },
              ]}
            />
          </Box>
        </Box>
      </Section>

      <Section flat paddingTop={48} paddingBottom={0}>
        <Box tag="section" aria-label={p.headerTitle} grid gridTemplateColumns={columns} gap={16} alignItems="start">
          {plans.map((plan) => (
            <PlanCard
              key={plan.id}
              name={plan.name}
              description={plan.blurb}
              price={plan.price}
              period={plan.period}
              recommended={plan.recommended}
              recommendedLabel={plan.recommended ? p.plans.pro.popular : undefined}
              custom={plan.custom}
              cta={{ label: plan.cta, onPress: () => router.push(plan.href) }}
              features={plan.features}
            />
          ))}
        </Box>
        <Text tag="p" display="block" margin={0} marginTop={20} fontSize={13} color="var(--kairo-text-secondary)">
          {p.footnote}
        </Text>
      </Section>

      <Section flat id="comparar">
        <Box display="flex" flexDirection="column" gap={tablet ? 40 : 32}>
          <SectionHeader title={c.title} />
          <PricingTable
            plans={[p.plans.free.name, p.plans.pro.name, p.plans.scale.name, p.plans.enterprise.name]}
            recommended={1}
            groups={c.groups}
            featureLabel={c.feature}
            includedLabel={c.included}
            notIncludedLabel={c.notIncluded}
            caption={c.title}
          />
        </Box>
      </Section>

      <Section flat id="preguntas" paddingTop={0}>
        <Box grid gridTemplateColumns={wide ? "minmax(0, 1fr) minmax(0, 1.6fr)" : "minmax(0, 1fr)"} gap={48} alignItems="start">
          <Box>
            <SectionHeader title={p.faqTitle} />
            <Text tag="p" display="block" margin={0} marginTop={-12} fontSize={17} color="var(--kairo-text-secondary)">
              {p.faqMore}{" "}
              <AppLink href="/#contacto" color="var(--kairo-color-accent)">
                {p.faqContact}
              </AppLink>
              .
            </Text>
          </Box>
          <Faq openFirst items={p.faq.map((item: { q: string; a: string }, index: number) => ({ id: String(index), question: item.q, answer: item.a }))} />
        </Box>
      </Section>
    </>
  );
}
