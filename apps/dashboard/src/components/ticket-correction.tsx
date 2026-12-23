// Correction of the AI classification: a new priority from the menu of the
// ticket heading, the type and category from the reclassify popover, and the
// rows of the evidence panel. All post to the correction endpoint and update the
// ticket in the store.

import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { correctClassification } from "@kairo/client-core/endpoints";
import { useTriageStore } from "@kairo/client-core/stores/triage-store";
import { TICKET_CATEGORIES, TICKET_TYPES, type Ticket } from "@kairo/types";
import { normalizeTicketCategory, normalizeTicketType } from "@/lib/ticket-labels";
import type { EvidenceRow, ReclassifyOption, ReclassifyPopoverProps } from "@kairo/ui";

type Patch = Partial<Pick<Ticket, "priority" | "ticket_type" | "category">>;

const typeId = (value: string) => `type:${value}`;
const categoryId = (value: string) => `category:${value}`;

export function useTicketCorrection(ticket: Ticket) {
  const { t } = useTranslation("dashboard");
  const applyCorrection = useTriageStore((state) => state.applyCorrection);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [picked, setPicked] = useState<{ type: string | null; category: string | null } | null>(null);

  const current = useMemo(
    () => ({
      type: ticket.ticket_type ? normalizeTicketType(ticket.ticket_type) : null,
      category: ticket.category ? normalizeTicketCategory(ticket.category) : null,
    }),
    [ticket.ticket_type, ticket.category],
  );
  const selection = picked ?? current;

  const options: ReclassifyOption[] = useMemo(
    () => [
      ...TICKET_TYPES.map((value) => ({ id: typeId(value), scale: "ticketType" as const, value, label: t(`ticketTypes.${normalizeTicketType(value)}`) })),
      ...TICKET_CATEGORIES.map((value) => ({ id: categoryId(value), scale: "category" as const, value, label: t(`ticketCategories.${normalizeTicketCategory(value) ?? value}`) })),
    ],
    [t],
  );

  const selected = [selection.type ? typeId(selection.type) : null, selection.category ? categoryId(selection.category) : null].filter((id): id is string => id !== null);
  const changed = selection.type !== current.type || selection.category !== current.category;

  async function post(body: Record<string, string>, patch: Patch): Promise<boolean> {
    try {
      const response = await correctClassification(ticket.id, body);
      if (!response.ok) return false;
      applyCorrection(ticket.id, patch);
      return true;
    } catch {
      return false;
    }
  }

  const reclassify: Omit<ReclassifyPopoverProps, "trigger"> = {
    open,
    onOpenChange: (next) => {
      setOpen(next);
      if (!next) {
        setPicked(null);
        setError(null);
      }
    },
    options,
    selected,
    onToggle: (id) => {
      const [scale, value] = id.split(":") as ["type" | "category", string];
      setPicked({ ...selection, [scale]: selection[scale] === value ? null : value });
    },
    onSave: async () => {
      setSaving(true);
      setError(null);
      const body: Record<string, string> = {};
      const patch: Patch = {};
      if (selection.type && selection.type !== current.type) {
        body.correct_ticket_type = selection.type;
        patch.ticket_type = selection.type as Ticket["ticket_type"];
      }
      if (selection.category && selection.category !== current.category) {
        body.correct_category = selection.category;
        patch.category = selection.category as Ticket["category"];
      }
      const ok = await post(body, patch);
      setSaving(false);
      if (ok) {
        setOpen(false);
        setPicked(null);
      } else {
        setError(t("correction.errorGeneric"));
      }
    },
    canSave: changed && selected.length > 0,
    saving,
    error: error ?? undefined,
    labels: {
      title: t("correction.dialogTitle"),
      explanation: t("correction.explanation"),
      categories: t("correction.categories"),
      cancel: t("correction.cancel"),
      save: t("correction.save"),
    },
  };

  return {
    reclassify,
    changePriority: (priority: "P1" | "P2" | "P3") => post({ correct_priority: priority }, { priority }),
  };
}

const PRIORITIES = ["P1", "P2", "P3"] as const;

type Field = "type" | "category" | "priority";

const FIELD_REQUEST = { type: ["correct_ticket_type", "ticket_type"], category: ["correct_category", "category"], priority: ["correct_priority", "priority"] } as const;

/** The classification of a ticket as evidence rows, each correctable in place unless the ticket is read only. */
export function useClassificationRows(ticket: Ticket | null, readOnly: boolean): EvidenceRow[] {
  const { t } = useTranslation("dashboard");
  const applyCorrection = useTriageStore((state) => state.applyCorrection);
  // One row is being corrected, or could not be saved; both forget the ticket they were for.
  const [editing, setEditing] = useState<string | null>(null);
  const [failed, setFailed] = useState<{ row: string; value: string } | null>(null);
  if (!ticket?.classified_at) return [];

  async function save(field: Field, value: string) {
    if (!ticket) return;
    const row = `${ticket.id}:${field}`;
    const [request, column] = FIELD_REQUEST[field];
    setEditing(null);
    setFailed(null);
    try {
      const response = await correctClassification(ticket.id, { [request]: value });
      if (!response.ok) throw new Error("Correction failed");
      applyCorrection(ticket.id, { [column]: value } as Patch);
    } catch {
      setFailed({ row, value });
    }
  }

  function row(field: Field, value: string | null, options: { value: string; label: string }[]): EvidenceRow {
    const id = `${ticket!.id}:${field}`;
    const key = t(`evidence.${field}`);
    return {
      id,
      key,
      value: value ?? t("evidence.unclassified"),
      correct: readOnly
        ? undefined
        : {
            label: t("evidence.correct"),
            cancelLabel: t("evidence.cancel"),
            ariaLabel: t("evidence.correctField", { field: key }),
            options,
            open: editing === id,
            onOpenChange: (open) => setEditing(open ? id : null),
            onChoose: (next) => void save(field, next),
            failed: failed?.row === id ? { message: t("evidence.saveFailed"), retryLabel: t("evidence.retry"), onRetry: () => void save(field, failed.value) } : undefined,
          },
    };
  }

  const typeLabel = (value: string) => t(`ticketTypes.${normalizeTicketType(value)}`);
  const categoryLabel = (value: string): string => {
    const known = normalizeTicketCategory(value);
    return known ? t(`ticketCategories.${known}`) : value;
  };
  const rows: EvidenceRow[] = [
    row("type", ticket.ticket_type ? typeLabel(ticket.ticket_type) : null, TICKET_TYPES.map((value) => ({ value, label: typeLabel(value) }))),
    row("category", ticket.category ? categoryLabel(ticket.category) : null, TICKET_CATEGORIES.map((value) => ({ value, label: categoryLabel(value) }))),
    row("priority", ticket.priority, PRIORITIES.map((value) => ({ value, label: value }))),
  ];
  if (ticket.sentiment) {
    rows.push({ id: `${ticket.id}:tone`, key: t("evidence.tone"), value: t(`escalatePanel.sentiment.${ticket.sentiment}`, { defaultValue: ticket.sentiment }) });
  }
  if (typeof ticket.classification_confidence === "number") {
    rows.push({ id: `${ticket.id}:confidence`, key: t("evidence.confidence"), value: "", confidence: ticket.classification_confidence });
  }
  return rows;
}
