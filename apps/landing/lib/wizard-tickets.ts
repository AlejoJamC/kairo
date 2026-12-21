import type { ClassificationProgress } from "@/lib/hooks/useClassificationProgress";
import { formatAge } from "@/lib/format-age";
import type { Translations } from "@/lib/i18n/locales/en";
import type { WizardTicket } from "@kairo/ui";

type Category = keyof ClassificationProgress["categories"];

/** The lowercase display name of each category, in the active language. */
export function categoryNames(w: Translations["wizard"]): Record<Category, string> {
  const d = w.detect;
  return {
    technical: d.categoryTechnical.toLowerCase(),
    billing: d.categoryBilling.toLowerCase(),
    account: d.categoryAccount.toLowerCase(),
    general: d.categoryGeneral.toLowerCase(),
    not_applicable: d.categoryNotApplicable.toLowerCase(),
  };
}

/** Rows of the classified queue, ready for the compact ticket list. */
export function toWizardTickets(recent: ClassificationProgress["recent"], names: Record<Category, string>): WizardTicket[] {
  return recent.map((row) => ({
    id: row.id,
    subject: row.subject ?? "",
    priority: row.priority,
    age: formatAge(row.classified_at),
    category: row.category ? { value: row.category, label: names[row.category] ?? row.category } : undefined,
    confidence: row.confidence,
  }));
}
