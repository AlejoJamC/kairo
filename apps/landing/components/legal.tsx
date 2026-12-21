"use client";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { LegalLink, LegalNotice, LegalPage, LegalSummary } from "@kairo/ui";
import { useTranslation } from "@/lib/i18n";

type LegalTab = "privacy" | "terms";

/** A legal document of the public web, bound to the translations and the router. */
export function LegalDocument({ title, updated, tab, toc, lead, children }: { title: string; updated: string; tab: LegalTab; toc: { id: string; title: string }[]; lead?: ReactNode; children: ReactNode }) {
  const { t } = useTranslation();
  const router = useRouter();
  const l = t.legalPage;

  return (
    <LegalPage
      tabs={[
        { id: "privacy", label: l.tabPrivacy, href: "/privacy" },
        { id: "terms", label: l.tabTerms, href: "/terms" },
      ]}
      current={tab}
      tabsLabel={l.tabsLabel}
      title={title}
      updated={`${updated} · ${l.version}`}
      tocLabel={l.tocLabel}
      tocNav={l.tocNav}
      toc={toc}
      lead={lead}
      onNavigate={(href) => router.push(href)}
    >
      {children}
    </LegalPage>
  );
}

/** What the privacy policy says in a few lines. */
export function PrivacySummary() {
  const { t } = useTranslation();
  const l = t.legalPage;
  return <LegalSummary id="summary" title={l.summaryTitle} points={l.summaryPoints} note={l.summaryNote} />;
}

/** The first block of the terms: they are accepted together with the privacy policy. */
export function TermsNotice() {
  const { t } = useTranslation();
  const l = t.legalPage;
  return (
    <LegalNotice>
      {l.noticeBefore} <LegalLink href="/privacy">{l.noticeLink}</LegalLink>
      {l.noticeAfter}
    </LegalNotice>
  );
}
