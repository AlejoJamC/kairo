'use client';

import { KairoMark, Text } from '@kairo/ui';
import { AppLink } from '@/components/app-link';
import { useTranslation } from '@/lib/i18n';

/** The logo on the accent surfaces of the access pages, linked home. */
export function BrandLink() {
  const { t } = useTranslation();
  return (
    <AppLink href="/" aria-label={t.login.homeLabel} display="inline-flex" alignItems="center" gap={8}>
      <KairoMark size={24} />
      <Text fontSize={20} fontWeight={600} letterSpacing={-0.8} lineHeightRatio={1} color="var(--kairo-color-on-accent)">
        Kairo
      </Text>
    </AppLink>
  );
}
