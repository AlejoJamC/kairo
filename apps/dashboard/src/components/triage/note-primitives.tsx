import { useTranslation } from "react-i18next";
import { Chip, Icon } from "@kairo/ui";

// ---------------------------------------------------------------------------
// KAI-232 — small shared pieces of the internal-notes surface. Kept here (not
// inlined per screen) because the composer, the thread, the Notes tab and the
// bell all reuse them, and the amber grammar must stay identical across the
// four. All colors come from the --k-note-* / --k-mention-* tokens.
// ---------------------------------------------------------------------------

/** "TEAM ONLY" — the permanent reminder that a note never reaches the customer. */
export function TeamOnlyChip({ size = "md" }: { size?: "sm" | "md" }) {
  const { t } = useTranslation("dashboard");
  return (
    <Chip tone="note" mono size={size} icon={<Icon name="lock" size={size === "sm" ? 9 : 10} />}>
      {t("notes.teamOnly", "TEAM ONLY")}
    </Chip>
  );
}
