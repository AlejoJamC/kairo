"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { KairoLogo, TopNav } from "@kairo/ui";
import { useTranslation } from "@/lib/i18n";
import { AppLink } from "@/components/app-link";

export function Header() {
  const { t } = useTranslation();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  return (
    <TopNav
      label={t.header.navLabel}
      brand={<AppLink href="/"><KairoLogo size={24} /></AppLink>}
      links={[
        { id: "how", label: t.header.navHow, href: "/#como" },
        { id: "product", label: t.header.navProduct, href: "/#producto" },
        { id: "audience", label: t.header.navForWhom, href: "/#para-quien" },
        { id: "pricing", label: t.header.navPricing, href: "/pricing" },
      ]}
      menu={{ label: t.header.menu, open, onToggle: () => setOpen((value) => !value) }}
      signIn={{ label: t.header.login, href: "/login" }}
      cta={{ label: t.header.getStarted, onPress: () => router.push("/#contacto") }}
    />
  );
}
