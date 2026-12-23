"use client";

import { KairoLogo, SiteFooter } from "@kairo/ui";
import { useTranslation } from "@/lib/i18n";
import { AppLink } from "@/components/app-link";
import { LangToggle } from "@/components/lang-toggle";

export function Footer() {
  const { t } = useTranslation();
  const h = t.home;

  return (
    <SiteFooter
      brand={<AppLink href="/"><KairoLogo size={24} /></AppLink>}
      description={h.footerDescription}
      columns={[
        {
          title: h.footerProduct,
          links: [
            { label: h.footerTriage, href: "/#producto" },
            { label: h.footerSecurity, href: "/#seguridad" },
            { label: t.header.navPricing, href: "/pricing" },
          ],
        },
        {
          title: h.footerResources,
          links: [
            { label: h.footerHow, href: "/#como" },
            { label: h.footerWho, href: "/#para-quien" },
          ],
        },
        { title: h.footerCompany, links: [{ label: h.footerContact, href: "/#contacto" }] },
        {
          title: h.footerLegal,
          links: [
            { label: t.footer.privacy, href: "/privacy" },
            { label: t.footer.terms, href: "/terms" },
          ],
        },
      ]}
      copyright={t.landing.footerCopyright}
      language={<LangToggle />}
      version={h.footerVersion}
    />
  );
}
