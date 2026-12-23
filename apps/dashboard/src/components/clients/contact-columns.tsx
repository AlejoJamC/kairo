import { useTranslation } from "react-i18next";
import type { ContactRow } from "@kairo/client-core/contact-row";
import { tokens } from "@kairo/tokens";
import {
  Box, DataTableMainCell, Icon, IconButton, Menu, MenuItem, Popover, PopoverContent, PopoverTrigger, Spinner, Text,
  type DataTableColumn,
} from "@kairo/ui";
import { ExternalSourceBadge, StatusBadge } from "@/components/clients/contact-parts";
import { relativeTime } from "@/components/clients/contact-helpers";

interface ContactColumnHandlers {
  onEdit: (row: ContactRow) => void;
  onDelete: (row: ContactRow) => void;
  onQuickConfirm: (row: ContactRow) => void;
  /** id of the client row being deleted. */
  deletingId: string | null;
  /** The rows carry their own actions when no record opens next to the table. */
  rowActions: boolean;
}

/** Columns of the contacts table: clients and drafts share one row model. */
export function useContactColumns({ onEdit, onDelete, onQuickConfirm, deletingId, rowActions }: ContactColumnHandlers): DataTableColumn<ContactRow>[] {
  const { t, i18n } = useTranslation("clients");
  const figure = (value: string | number, color?: string) => <Text font="mono" color={color}>{value}</Text>;
  const columns: DataTableColumn<ContactRow>[] = [
    {
      id: "contact", header: t("table.client"), width: "34%",
      render: (row) => (
        <DataTableMainCell
          name={row.displayName}
          seed={row.id}
          sub={row.organization ? `${row.organization} · ${row.email ?? row.phone ?? ""}` : (row.email ?? row.phone ?? "—")}
          badge={<>
            <StatusBadge status={row.status} />
            {row.externalSource && <ExternalSourceBadge source={row.externalSource} />}
          </>}
        />
      ),
    },
    { id: "plan", header: t("table.plan"), width: "14%", from: "tablet", render: (row) => row.plan ?? t("plan.none") },
    { id: "sla", header: t("table.slaLevel"), width: "16%", from: "desktop", render: (row) => figure(row.slaLevel ?? "—") },
    { id: "tickets", header: t("table.tickets"), width: "10%", from: "tablet", render: (row) => figure(row.ticketCount) },
    {
      id: "outOfSla", header: t("table.outOfSla"), width: "12%", from: "tablet",
      render: (row) => (row.outOfSlaCount ? figure(row.outOfSlaCount, tokens["color.bad-ink"]) : figure("—")),
    },
    {
      id: "last", header: t("table.lastContact"), width: "14%",
      render: (row) => <Text color={tokens["text.secondary"]}>{relativeTime(row.lastSeenAt, i18n.language, t("record.now"))}</Text>,
    },
  ];
  if (!rowActions) return columns;

  return [
    ...columns,
    {
      id: "actions", header: "", width: "56px",
      render: (row) => {
        const deleting = deletingId === row.id.replace("client:", "");
        if (row.source === "draft") {
          if (row.status !== "proposed") return null;
          return (
            <IconButton label={t("actions.confirm")} onPress={() => onQuickConfirm(row)}>
              <Icon name="check" size={14} color={tokens["color.ok-ink"]} />
            </IconButton>
          );
        }
        return (
          <Box position="relative" onClick={(e) => e.stopPropagation()}>
            <Popover>
              <PopoverTrigger>
                <IconButton label={t("actions.more")}>
                  {deleting ? <Spinner /> : <Icon name="more" size={14} />}
                </IconButton>
              </PopoverTrigger>
              <PopoverContent role="menu" label={t("actions.more")} width={160}>
                <Menu label={t("actions.more")}>
                  <MenuItem label={t("actions.edit")} icon={<Icon name="draft" size={13} />} onSelect={() => onEdit(row)} />
                  <MenuItem label={t("actions.delete")} icon={<Icon name="trash" size={13} />} destructive disabled={deleting} onSelect={() => onDelete(row)} />
                </Menu>
              </PopoverContent>
            </Popover>
          </Box>
        );
      },
    },
  ];
}
