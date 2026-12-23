import { useState } from "react";
import { useTranslation } from "react-i18next";
import { type ContactRow } from "@kairo/client-core/contact-row";
import { confirmDraft, rejectDraft, unrejectDraft, editDraft, type EditPatch } from "@kairo/client-core/draft-actions";
import { Box, Button, Callout, ClientPanel, Field, FieldInput, Pane } from "@kairo/ui";
import { useClientPanelLabels } from "@/hooks/use-client-panel-labels";
import type { Client } from "@/types";

/** The record of the chosen row, next to the table: a client or a detected draft. */
export function ClientRecord({
  row,
  client,
  deleting,
  onClose,
  onEditClient,
  onDeleteClient,
  onOptimisticRemove,
  onOptimisticRestore,
}: {
  row: ContactRow;
  client: Client | null;
  deleting: boolean;
  onClose: () => void;
  onEditClient: (client: Client) => void;
  onDeleteClient: (client: Client) => void;
  onOptimisticRemove: (id: string) => void;
  onOptimisticRestore: (id: string) => void;
}) {
  const { t } = useTranslation("clients");
  const isDraft = row.source === "draft";
  const draftRawId = row.id.replace("draft:", "");

  // Edit mode state
  const [editMode, setEditMode]     = useState(false);
  const [editValues, setEditValues] = useState({
    display_name: row.displayName ?? "",
    email:        row.email ?? "",
    phone:        row.phone ?? "",
    organization: row.organization ?? "",
  });
  const [editError, setEditError]   = useState<string | null>(null);
  const [saving, setSaving]         = useState(false);
  const [actionBusy, setActionBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const isProposed  = isDraft && row.status === "proposed";
  const isRejected  = isDraft && row.status === "rejected";
  const isKairoCreated = (row as ContactRow & { origin?: string }).origin === "kairo_created" ||
    // fallback: external source absent → assume kairo_created for proposed drafts without external badge
    (!row.externalSource && isProposed);

  const handleConfirm = async () => {
    if (actionBusy) return;
    setActionBusy(true);
    setActionError(null);
    try {
      await confirmDraft(draftRawId, row.lastSeenAt);
      onOptimisticRemove(row.id);
    } catch {
      setActionError(t("errors.genericAction"));
      onOptimisticRestore(row.id);
    } finally {
      setActionBusy(false);
    }
  };

  const handleReject = async () => {
    if (actionBusy) return;
    setActionBusy(true);
    setActionError(null);
    try {
      await rejectDraft(draftRawId);
      onOptimisticRemove(row.id);
    } catch {
      setActionError(t("errors.genericAction"));
      onOptimisticRestore(row.id);
    } finally {
      setActionBusy(false);
    }
  };

  const handleUnreject = async () => {
    setActionBusy(true);
    setActionError(null);
    try {
      await unrejectDraft(draftRawId);
      onOptimisticRemove(row.id);
    } catch {
      setActionError(t("errors.genericAction"));
      onOptimisticRestore(row.id);
    } finally {
      setActionBusy(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setEditError(null);
    const patch: EditPatch = {
      display_name: editValues.display_name || null,
      email:        editValues.email || null,
      phone:        editValues.phone || null,
      organization: editValues.organization || null,
    };
    try {
      await editDraft(draftRawId, patch);
      setEditMode(false);
    } catch (err) {
      const error = err as Error & { code?: string };
      if (error.message === "invalid_email_format") {
        setEditError(t("errors.invalidEmail"));
      } else if (error.message === "invalid_phone_format") {
        setEditError(t("errors.invalidPhone"));
      } else if (error.code === "merge_candidate") {
        setEditError(t("errors.mergeCandidate"));
      } else {
        setEditError(t("errors.genericSave"));
      }
    } finally {
      setSaving(false);
    }
  };

  const labels = useClientPanelLabels();
  const { t: tDashboard } = useTranslation("dashboard");
  const canEditDraft = isProposed && isKairoCreated;
  const fieldLabels = { display_name: t("form.nameLabel"), email: t("detail.email"), phone: t("detail.phone"), organization: t("detail.organization") };
  const external = isProposed && !isKairoCreated;

  return (
    <Pane kind="context" label={row.displayName} open onClose={onClose}>
      <Box flexGrow={1} flexShrink={1} flexBasis="0%" minHeight={0} scroll>
        {actionError && (
          <Box paddingTop={18} paddingHorizontal={18}>
            <Callout tone="error">{actionError}</Callout>
          </Box>
        )}
        {editMode ? (
          <Box display="flex" flexDirection="column" gap={10} padding={18}>
            {(["display_name", "email", "phone", "organization"] as const).map((field) => (
              <Field key={field} label={fieldLabels[field]}>
                <FieldInput value={editValues[field]} onChangeText={(value) => setEditValues((v) => ({ ...v, [field]: value }))} />
              </Field>
            ))}
            {editError && <Callout tone="error">{editError}</Callout>}
            <Box display="flex" gap={8}>
              <Button variant="primary" loading={saving} onPress={handleSave}>{t("actions.save")}</Button>
              <Button disabled={saving} onPress={() => { setEditMode(false); setEditError(null); }}>{t("actions.cancel")}</Button>
            </Box>
          </Box>
        ) : (
          <ClientPanel
            name={row.displayName}
            email={row.email}
            onClose={onClose}
            draft={isProposed ? { onConfirm: handleConfirm, onReject: handleReject, onEdit: canEditDraft ? () => setEditMode(true) : undefined } : null}
            actions={
              client
                ? [
                    { id: "edit", label: t("actions.edit"), onPress: () => onEditClient(client) },
                    { id: "delete", label: t("actions.delete"), variant: "ghost", loading: deleting, onPress: () => onDeleteClient(client) },
                  ]
                : isRejected
                  ? [{ id: "reactivate", label: t("actions.reactivate"), variant: "primary", loading: actionBusy, onPress: handleUnreject }]
                  : []
            }
            account={{
              identification: client?.legalId ?? null,
              phone: row.phone,
              plan: row.plan,
              slaLevel: row.slaLevel,
              authorizedEmails: client ? client.authorizedEmails : row.email ? [row.email] : null,
              contacts: client?.contactPersons ?? null,
              tickets: { value: row.ticketCount },
              outOfSla: client && client.ticketCount > 0
                ? { breached: client.outOfSlaCount, text: tDashboard("clientPanel.outOfSlaText", { breached: client.outOfSlaCount, total: client.ticketCount }) }
                : null,
            }}
            labels={{
              ...labels,
              close: t("actions.close"),
              draftNotice: external ? t("actions.externalReadOnly", { source: row.externalSource ?? "external" }) : labels.draftNotice,
            }}
          />
        )}
      </Box>
    </Pane>
  );
}
