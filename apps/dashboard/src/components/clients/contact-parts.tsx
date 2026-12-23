import { useTranslation } from "react-i18next";
import type { ContactRowStatus } from "@kairo/client-core/contact-row";
import { Badge } from "@kairo/ui";

/** Draft and rejected rows carry a badge; a client carries none. */
export function StatusBadge({ status }: { status: ContactRowStatus }) {
  const { t } = useTranslation("clients");
  if (status === "confirmed") return null;
  return status === "proposed" ? <Badge variant="draft">{t("badges.draft")}</Badge> : <Badge variant="outline">{t("badges.rejected")}</Badge>;
}

export function ExternalSourceBadge({ source }: { source: string }) {
  return <Badge variant="outline">{source}</Badge>;
}
