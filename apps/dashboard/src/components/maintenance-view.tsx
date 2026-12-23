// What the dashboard shows while it is in maintenance mode, or has no panel to
// draw: what is going on and the way to reach support.

import { useTranslation } from "react-i18next";
import { getPlatform } from "@kairo/client-core/config";
import { tokens } from "@kairo/tokens";
import { Button, EmptyState, KairoCharacter, Text } from "@kairo/ui";

const SUPPORT_EMAIL = "hola@holakairo.com";

export function MaintenanceView() {
  const { t } = useTranslation("dashboard");
  const mail = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(t("maintenance.subject"))}`;
  return (
    <EmptyState
      variant="selection"
      icon={<KairoCharacter size={96} expression="paused" />}
      title={t("maintenance.title")}
      description={t("maintenance.text")}
      hint={<Text font="mono" fontSize={12} color={tokens["text.tertiary"]}>{SUPPORT_EMAIL}</Text>}
      action={<Button variant="primary" onPress={() => getPlatform().navigation.navigate(mail)}>{t("maintenance.action")}</Button>}
    />
  );
}
