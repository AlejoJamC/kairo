import { useState, useEffect, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import { ClientFormModal } from "@/components/client-form-modal";
import { listClients, deleteClient } from "@kairo/client-core/endpoints";
import { useAuth } from "@kairo/client-core/auth";
import { useDraftContacts } from "@kairo/client-core/hooks/use-draft-contacts";
import { mapClientToRow, type ContactRow } from "@kairo/client-core/contact-row";
import { confirmDraft, bulkConfirmByOrganization } from "@kairo/client-core/draft-actions";
import type { Client } from "@/types";
import { tokens } from "@kairo/tokens";
import { Button, Callout, DataTable, Dialog, FilterPillSelect, Icon, KpiStrip, PageFrame, PageHeader, PageSearch, PageToolbar, Pane, Segmented, Text, Toast } from "@kairo/ui";
import { useContactColumns } from "@/components/clients/contact-columns";
import { mapRow } from "@/components/clients/contact-helpers";
import { ClientRecord } from "@/components/clients/client-record";
import { CONTACT_DETAIL_DRAWER_ENABLED } from "@/lib/panel-flags";

type Tab = "all" | "outOfSla" | "drafts";

// ---------------------------------------------------------------------------
// ClientDirectory
// ---------------------------------------------------------------------------

export function ClientDirectory() {
  const { t } = useTranslation("clients");
  const { accountId } = useAuth();

  // Clients (BFF)
  const [clients, setClients]       = useState<Client[]>([]);
  const [clientsLoading, setClientsLoading] = useState(true);
  const [clientsFailed, setClientsFailed] = useState(false);

  // Drafts (Supabase direct, polling)
  const { drafts, error: draftsError, loading: draftsLoading, retry: retryDrafts } = useDraftContacts(accountId);

  // UI state
  const [tab, setTab]                   = useState<Tab>("all");
  const [orgFilter, setOrgFilter]       = useState<string>("all");
  const [search, setSearch]             = useState("");
  const [formOpen, setFormOpen]         = useState(false);
  const [editingClient, setEditing]     = useState<Client | null>(null);
  const [deleting, setDeleting]         = useState<string | null>(null);
  const [selectedId, setSelectedId]     = useState<string | null>(null);
  // Optimistic removed draft ids (removed on quick confirm/reject, restored on polling error)
  const [optimisticRemovedIds, setOptimisticRemovedIds] = useState<Set<string>>(() => new Set());
  // Bulk confirm modal state
  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const [bulkConfirming, setBulkConfirming] = useState(false);
  const [bulkToast, setBulkToast]         = useState<string | null>(null);

  // Animate only rows whose id is new in the current poll.
  // The "seen" set is internal bookkeeping (no re-render needed) — keep it in a
  // ref. Only `newIds` (which controls render) lives in state. This avoids the
  // cascading-state warning while keeping the behavior correct.
  const seenIdsRef    = useRef<Set<string>>(new Set());
  const seenInitedRef = useRef(false);
  const [newIds, setNewIds] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    if (draftsLoading) return;
    const currentIds = new Set(drafts.map((d) => d.id));

    if (!seenInitedRef.current) {
      // First successful load: prime the seen set, do NOT animate existing rows.
      seenIdsRef.current   = currentIds;
      seenInitedRef.current = true;
      return;
    }

    const fresh = new Set<string>();
    for (const id of currentIds) {
      if (!seenIdsRef.current.has(id)) fresh.add(id);
    }

    if (fresh.size === 0) return;

    seenIdsRef.current = currentIds;
    // Intentional sync setState in effect: this is a "diff vs last poll" signal.
    // The cascading-render warning does not apply — there is no derived chain.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNewIds(fresh);
    const handle = setTimeout(() => setNewIds(new Set()), 600);
    return () => clearTimeout(handle);
  }, [drafts, draftsLoading]);

  // -------------------------------------------------------------------------
  // Fetch clients on mount
  // -------------------------------------------------------------------------
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let cancelled = false;
    listClients()
      .then((res) => {
        if (!res.ok) throw new Error("clients_unavailable");
        return res.json();
      })
      .then((data) => {
        if (cancelled) return;
        setClients((data.clients as Record<string, unknown>[]).map(mapRow));
        setClientsFailed(false);
      })
      .catch(() => { if (!cancelled) setClientsFailed(true); })
      .finally(() => { if (!cancelled) setClientsLoading(false); });
    return () => { cancelled = true; };
  }, [attempt]);

  // -------------------------------------------------------------------------
  // Unified rows (clients + drafts)
  // TODO KAI-230: dedupe by email/phone between draft rows and client rows
  // -------------------------------------------------------------------------
  const allRows: ContactRow[] = useMemo(() => {
    const clientRows = clients.map(mapClientToRow);
    // Order: proposed → confirmed → rejected
    const statusOrder: Record<string, number> = { proposed: 0, confirmed: 1, rejected: 2 };
    return [...drafts, ...clientRows].sort((a, b) => {
      const sA = statusOrder[a.status] ?? 0;
      const sB = statusOrder[b.status] ?? 0;
      if (sA !== sB) return sA - sB;
      // Within same status bucket: ticketCount DESC, then lastSeenAt DESC
      if (b.ticketCount !== a.ticketCount) return b.ticketCount - a.ticketCount;
      const tA = a.lastSeenAt ? new Date(a.lastSeenAt).getTime() : 0;
      const tB = b.lastSeenAt ? new Date(b.lastSeenAt).getTime() : 0;
      return tB - tA;
    });
  }, [drafts, clients]);

  // Org list for filter dropdown (drafts only, >= 2 distinct orgs to show)
  const orgList = useMemo(() => {
    const orgs = new Set<string>();
    for (const row of allRows) {
      if (row.organization) orgs.add(row.organization);
    }
    return Array.from(orgs).sort();
  }, [allRows]);

  // Proposed draft count for selected org (used in bulk confirm modal)
  const proposedCountForOrg = useMemo(() => {
    if (orgFilter === "all") return 0;
    return allRows.filter(
      (r) => r.source === "draft" && r.status === "proposed" && r.organization === orgFilter
    ).length;
  }, [allRows, orgFilter]);

  // The removed drafts leave the list until the next poll brings their new state.
  const listedRows = useMemo(() => allRows.filter((r) => !optimisticRemovedIds.has(r.id)), [allRows, optimisticRemovedIds]);
  const draftRows = useMemo(() => listedRows.filter((r) => r.source === "draft" && r.status === "proposed"), [listedRows]);
  const outOfSlaRows = useMemo(() => listedRows.filter((r) => (r.outOfSlaCount ?? 0) > 0), [listedRows]);

  // -------------------------------------------------------------------------
  // Filter pipeline: tab → organization (drafts) → search
  // -------------------------------------------------------------------------
  const filteredRows = useMemo(() => {
    let rows = tab === "drafts" ? draftRows : tab === "outOfSla" ? outOfSlaRows : listedRows;

    if (tab === "drafts" && orgFilter !== "all") {
      rows = rows.filter((r) => r.organization === orgFilter);
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      rows = rows.filter(
        (r) =>
          r.displayName.toLowerCase().includes(q) ||
          (r.email?.toLowerCase().includes(q) ?? false) ||
          (r.phone?.toLowerCase().includes(q) ?? false) ||
          (r.organization?.toLowerCase().includes(q) ?? false),
      );
    }

    return rows;
  }, [tab, listedRows, draftRows, outOfSlaRows, orgFilter, search]);

  const selectedRow = listedRows.find((r) => r.id === selectedId) ?? null;
  const clientOf = (row: ContactRow) => clients.find((c) => c.id === row.id.replace("client:", "")) ?? null;
  const editClient = (client: Client) => { setEditing(client); setFormOpen(true); };

  // -------------------------------------------------------------------------
  // Draft quick action handlers
  // -------------------------------------------------------------------------
  const handleQuickConfirm = async (row: ContactRow) => {
    const draftRawId = row.id.replace("draft:", "");
    setOptimisticRemovedIds((prev) => new Set([...prev, row.id]));
    try {
      await confirmDraft(draftRawId, row.lastSeenAt);
    } catch {
      // Restore on failure
      setOptimisticRemovedIds((prev) => {
        const next = new Set(prev);
        next.delete(row.id);
        return next;
      });
    }
  };

  const handleBulkConfirm = async () => {
    if (orgFilter === "all") return;
    setBulkConfirming(true);
    try {
      const count = await bulkConfirmByOrganization(orgFilter);
      setBulkModalOpen(false);
      setBulkToast(t("actions.bulkConfirmSuccess", { count }));
      setTimeout(() => setBulkToast(null), 4000);
    } catch {
      setBulkToast(t("errors.genericAction"));
      setTimeout(() => setBulkToast(null), 4000);
    } finally {
      setBulkConfirming(false);
    }
  };

  // -------------------------------------------------------------------------
  // Client CRUD handlers (unchanged)
  // -------------------------------------------------------------------------
  const handleSaved = (saved: Client) => {
    setClients((prev) => {
      const idx = prev.findIndex((c) => c.id === saved.id);
      if (idx >= 0) {
        // The saved record carries no ticket figures: they stay as loaded.
        const { ticketCount, openTicketCount, outOfSlaCount, lastContactAt, csatAvg } = prev[idx]!;
        const next = [...prev];
        next[idx] = { ...saved, ticketCount, openTicketCount, outOfSlaCount, lastContactAt, csatAvg };
        return next;
      }
      return [...prev, saved].sort((a, b) => a.name.localeCompare(b.name));
    });
  };

  const handleDelete = async (clientId: string, name: string) => {
    if (!window.confirm(t("actions.confirmDelete", { name }))) return;
    setDeleting(clientId);
    try {
      await deleteClient(clientId);
      setClients((prev) => prev.filter((c) => c.id !== clientId));
    } catch { /* ignore */ }
    finally { setDeleting(null); }
  };

  const columns = useContactColumns({
    deletingId: deleting,
    rowActions: !CONTACT_DETAIL_DRAWER_ENABLED,
    onEdit: (row) => {
      const client = clientOf(row);
      if (client) editClient(client);
    },
    onDelete: (row) => {
      const client = clientOf(row);
      if (client) void handleDelete(client.id, client.name);
    },
    onQuickConfirm: (row) => void handleQuickConfirm(row),
  });

  const loading = clientsLoading || draftsLoading;
  const count = loading || clientsFailed ? null : listedRows.length;
  const kpis = [
    { label: t("kpi.clients"), value: count },
    { label: t("kpi.openTickets"), value: clientsFailed ? null : clients.reduce((sum, c) => sum + c.openTicketCount, 0) },
    { label: t("kpi.outOfSla"), value: clientsFailed ? null : outOfSlaRows.length },
    { label: t("kpi.drafts"), value: draftsError ? null : draftRows.length },
  ];

  function emptyMessage() {
    if (search.trim() || tab === "outOfSla") return t("empty.filtered");
    if (tab === "drafts") return t("empty.noDrafts");
    return t("empty.noClients");
  }

  return (
    <>
      <Pane kind="page" label={t("title")}>
        <PageFrame>
          <PageHeader
            title={t("title")}
            count={count}
            countLabel={count === null ? undefined : t("countLabel", { count })}
            description={t("description")}
            action={
              <Button variant="primary" size="lg" icon={<Icon name="plus" size={13} color={tokens["color.on-accent"]} />} onPress={() => { setEditing(null); setFormOpen(true); }}>
                {t("addClient")}
              </Button>
            }
          />

          <KpiStrip items={kpis} loading={loading} />

          {/* Draft polling error banner */}
          {draftsError && (
            <Callout tone="error" icon={<Icon name="alert" size={14} />} actionLabel={t("retry")} onAction={retryDrafts}>
              {t("errorMessage")}
            </Callout>
          )}

          <PageToolbar>
            <Segmented<Tab>
              label={t("tabs.label")}
              value={tab}
              onChange={setTab}
              items={[
                { value: "all", label: t("tabs.all"), count },
                { value: "outOfSla", label: t("tabs.outOfSla"), count: loading || clientsFailed ? null : outOfSlaRows.length },
                { value: "drafts", label: t("tabs.drafts"), count: loading || draftsError ? null : draftRows.length },
              ]}
            />
            {tab === "drafts" && orgList.length >= 2 && (
              <FilterPillSelect
                label={t("filters.organization")}
                value={orgFilter}
                onValueChange={setOrgFilter}
                options={[{ value: "all", label: t("filters.allOrganizations") }, ...orgList.map((org) => ({ value: org, label: org }))]}
              />
            )}
            {tab === "drafts" && orgFilter !== "all" && proposedCountForOrg > 0 && (
              <Button variant="primary" size="lg" onPress={() => setBulkModalOpen(true)}>
                {t("actions.bulkConfirmButton", { org: orgFilter })}
              </Button>
            )}
            <PageSearch label={t("search.label")} placeholder={t("search.placeholder")} value={search} onChange={setSearch} />
          </PageToolbar>

          <DataTable
            label={t("title")}
            columns={columns}
            rows={filteredRows}
            rowKey={(row) => row.id}
            onRowClick={CONTACT_DETAIL_DRAWER_ENABLED ? (row) => setSelectedId(row.id) : undefined}
            selectedKey={selectedRow?.id ?? null}
            isNewRow={(row) => newIds.has(row.id)}
            loading={loading}
            error={clientsFailed ? { message: t("errors.load"), retryLabel: t("retry"), onRetry: () => { setClientsLoading(true); setAttempt((n) => n + 1); } } : undefined}
            emptyLabel={emptyMessage()}
          />
        </PageFrame>
      </Pane>

      {CONTACT_DETAIL_DRAWER_ENABLED && selectedRow && (
        <ClientRecord
          key={selectedRow.id}
          row={selectedRow}
          client={selectedRow.source === "client" ? clientOf(selectedRow) : null}
          deleting={deleting === selectedRow.id.replace("client:", "")}
          onClose={() => setSelectedId(null)}
          onEditClient={editClient}
          onDeleteClient={(client) => void handleDelete(client.id, client.name)}
          onOptimisticRemove={(id) => {
            setOptimisticRemovedIds((prev) => new Set([...prev, id]));
            setSelectedId(null);
          }}
          onOptimisticRestore={(id) => {
            setOptimisticRemovedIds((prev) => {
              const next = new Set(prev);
              next.delete(id);
              return next;
            });
          }}
        />
      )}

      {/* Bulk confirm modal */}
      <Dialog
        open={bulkModalOpen && orgFilter !== "all"}
        onOpenChange={(open) => { if (!bulkConfirming) setBulkModalOpen(open); }}
        title={t("actions.bulkConfirmModalTitle", { org: orgFilter })}
        maxWidth={400}
        footer={<>
          <Button disabled={bulkConfirming} onPress={() => setBulkModalOpen(false)}>{t("actions.cancel")}</Button>
          <Button variant="primary" loading={bulkConfirming} onPress={handleBulkConfirm}>{t("actions.confirm")}</Button>
        </>}
      >
        <Text tag="p" display="block" margin={0} fontSize={13} color={tokens["text.secondary"]} lineHeight={19.5}>
          {t("actions.bulkConfirmModalBody", { count: proposedCountForOrg })}
        </Text>
      </Dialog>

      {bulkToast && <Toast closeLabel={t("actions.cancel")} onClose={() => setBulkToast(null)}>{bulkToast}</Toast>}

      <ClientFormModal
        isOpen={formOpen}
        client={editingClient}
        onClose={() => setFormOpen(false)}
        onSaved={handleSaved}
      />
    </>
  );
}
