import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "@kairo/client-core/auth";
import { updateProfileName } from "@kairo/client-core/queries";
import { getCurrentAccount, updateAccountBusinessContext, updateAccountTicketPrefix, getOperationalSlaConfig, saveOperationalSlaConfig, listChannels } from "@kairo/client-core/endpoints";
import { INDUSTRIES, INDUSTRY_NAMES, isIndustryChoice } from "@kairo/types/industry";
import { normalizeTicketPrefix } from "@kairo/types/ticket-id";
import { useAccountMembers } from "@kairo/client-core/hooks/use-account-members";
import type { AppView } from "@/types";
import {
  Avatar, Box, Button, Callout, EmptyState, Field, FieldInput, FieldSelect, FieldTextarea, Icon, IntegrationCard, MemberRow, MemberTable, NavItem,
  PageFormFooter, PageFrame, PageHeader, SettingsCard, SettingsNav, SettingsRow, Skeleton, SlaPolicyCard, Text, isSlaOrderValid,
  type IconName, type SlaPolicyKey,
} from "@kairo/ui";
import { tokens } from "@kairo/tokens";
import { useBreakpoints } from "@/hooks/use-breakpoints";

interface Props {
  onViewChange: (view: AppView) => void;
}

type SettingsSection = "workspace" | "team" | "integrations" | "triage" | "sla" | "billing" | "security" | "api";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function buildNavItems(t: (...args: any[]) => string): { id: SettingsSection; label: string; icon: IconName }[] {
  return [
    { id: "workspace",    label: t("dashboard:settings.nav.workspace"),    icon: "panel" },
    { id: "team",         label: t("dashboard:settings.nav.team"),         icon: "clients" },
    { id: "integrations", label: t("dashboard:settings.nav.integrations"), icon: "layers" },
    { id: "triage",       label: t("dashboard:settings.nav.triage"),       icon: "spark" },
    { id: "sla",          label: t("dashboard:settings.nav.sla"),          icon: "alarm" },
    { id: "security",     label: t("dashboard:settings.nav.security"),     icon: "lock" },
    { id: "billing",      label: t("dashboard:settings.nav.billing"),      icon: "tag" },
    { id: "api",          label: t("dashboard:settings.nav.api"),          icon: "code" },
  ];
}

// ── Workspace ────────────────────────────────────────────────────────────────

function WorkspaceSection() {
  const { t, i18n } = useTranslation(["dashboard"]);
  const { profile, accountId, userRole, refreshProfile, accountRevision } = useAuth();
  const initial = profile?.company_name ?? "";
  const [nameDraft, setName] = useState<string | null>(null);
  const name = nameDraft ?? initial;
  const [industry, setIndustry] = useState<string | null>(null);
  const [businessContext, setBusinessContext] = useState("");
  const [savedContext, setSavedContext] = useState("");
  const [ticketPrefix, setTicketPrefix] = useState("");
  const [savedPrefix, setSavedPrefix] = useState("");
  const [accountLoaded, setAccountLoaded] = useState(false);
  const [accountLoadFailed, setAccountLoadFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const canEditAccount = userRole === "owner" || userRole === "admin";
  const language = i18n.language.startsWith("es") ? "es" : "en";

  useEffect(() => {
    let cancelled = false;
    if (!accountId) return () => { cancelled = true; };
    getCurrentAccount()
      .then(async (response) => {
        if (!response.ok) throw new Error("Account unavailable");
        return response.json() as Promise<{ id: string; industry: string | null; business_context: string | null; ticket_prefix: string | null }>;
      })
      .then((account) => {
        if (cancelled) return;
        if (account.id !== accountId) throw new Error("Account mismatch");
        setIndustry(account.industry);
        setBusinessContext(account.business_context ?? "");
        setSavedContext(account.business_context ?? "");
        setTicketPrefix(account.ticket_prefix ?? "");
        setSavedPrefix(account.ticket_prefix ?? "");
        setAccountLoaded(true);
      })
      .catch(() => { if (!cancelled) setAccountLoadFailed(true); });
    return () => { cancelled = true; };
  }, [accountId, accountRevision]);

  const save = async () => {
    setSaving(true);
    setError(undefined);
    try {
      if (name !== initial) {
        const { error: saveError } = await updateProfileName(profile!.id, name);
        if (saveError) { setError(t("dashboard:settings.savedError")); return; }
        await refreshProfile();
        setName(null);
      }
      if (businessContext !== savedContext && accountId && accountLoaded && canEditAccount) {
        const response = await updateAccountBusinessContext(accountId, businessContext);
        if (!response.ok) { setError(t("dashboard:settings.savedError")); return; }
        const result: { business_context: string | null } = await response.json();
        setBusinessContext(result.business_context ?? "");
        setSavedContext(result.business_context ?? "");
      }
      if (ticketPrefix !== savedPrefix && accountId && accountLoaded && canEditAccount) {
        const response = await updateAccountTicketPrefix(accountId, ticketPrefix);
        if (!response.ok) { setError(t("dashboard:settings.savedError")); return; }
        const result: { ticket_prefix: string } = await response.json();
        setTicketPrefix(result.ticket_prefix);
        setSavedPrefix(result.ticket_prefix);
        await refreshProfile();
      }
    } catch {
      setError(t("dashboard:settings.savedError"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader title={t("dashboard:settings.workspace.title")} />
      <SettingsCard>
        <Box display="flex" gap={14} alignItems="flex-end">
          <Avatar name={name || "W"} seed={name || "workspace"} size={56} />
          <Box flexGrow={1} flexShrink={1} flexBasis="0%">
            <Field label={t("dashboard:settings.workspace.nameLabel")}>
              <FieldInput value={name} onChangeText={setName} placeholder={t("dashboard:settings.companyPlaceholder")} />
            </Field>
          </Box>
        </Box>
        <Box grid gridTemplateColumns="repeat(auto-fit, minmax(min(220px, 100%), 1fr))" gap={16}>
          <Field label={t("dashboard:settings.workspace.urlLabel")}>
            <FieldInput readOnly placeholder={t("dashboard:settings.workspace.urlPlaceholder")} />
          </Field>
          <Field label={t("dashboard:settings.workspace.timezoneLabel")}>
            <FieldInput readOnly placeholder={t("dashboard:settings.workspace.timezonePlaceholder")} />
          </Field>
        </Box>
        <Box display="flex" flexDirection="column" gap={16}>
          <Box grid gridTemplateColumns="1fr 180px" gap={16}>
            <Field label={t("dashboard:settings.workspace.industryLabel")}>
              <FieldSelect value={industry && isIndustryChoice(industry) ? industry : ""} disabled>
                <option value="">{t("dashboard:settings.workspace.industryUnselected")}</option>
                {INDUSTRIES.map((value) => <option key={value} value={value}>{INDUSTRY_NAMES[value][language]}</option>)}
                <option value="other">{t("dashboard:settings.workspace.industryOther")}</option>
              </FieldSelect>
            </Field>
            <Field label={t("dashboard:settings.workspace.ticketPrefixLabel")}>
              <FieldInput
                value={ticketPrefix}
                onChangeText={(value) => setTicketPrefix(normalizeTicketPrefix(value))}
                placeholder={t("dashboard:settings.workspace.ticketPrefixPlaceholder")}
                invalid={accountLoaded && ticketPrefix === ""}
                disabled={!accountLoaded || !canEditAccount || saving}
              />
            </Field>
          </Box>
          {accountLoaded && savedPrefix === "" && (
            <Callout tone="error">{t("dashboard:settings.workspace.ticketPrefixMissing")}</Callout>
          )}
          <Field label={t("dashboard:settings.workspace.businessContextLabel")}>
            <FieldTextarea
              value={businessContext}
              onChangeText={setBusinessContext}
              placeholder={t("dashboard:settings.workspace.businessContextPlaceholder")}
              maxLength={2500}
              rows={4}
              disabled={!accountLoaded || !canEditAccount || saving}
            />
          </Field>
        </Box>
      </SettingsCard>
      <SettingsCard rows>
        <SettingsRow icon="globe" title={t("dashboard:settings.workspace.langTitle")} description={t("dashboard:settings.workspace.langDesc")} controlId="workspace-language">
          <FieldSelect id="workspace-language" width={220}>
            <option>{t("dashboard:settings.workspace.langLatam")}</option>
            <option>{t("dashboard:settings.workspace.langEnglish")}</option>
          </FieldSelect>
        </SettingsRow>
      </SettingsCard>
      <PageFormFooter
        onDiscard={() => { setName(null); setBusinessContext(savedContext); setTicketPrefix(savedPrefix); setError(undefined); }}
        onSave={save}
        canSave={name !== initial || (accountLoaded && canEditAccount && (businessContext !== savedContext || ticketPrefix !== savedPrefix))}
        saving={saving}
        error={error ?? (accountLoadFailed ? t("dashboard:settings.workspace.loadError") : undefined)}
        labels={{ discard: t("dashboard:settings.discard"), save: t("dashboard:settings.saveChanges") }}
      />
    </>
  );
}

// ── Team ──────────────────────────────────────────────────────────────────────

function TeamSection() {
  const { t } = useTranslation(["dashboard"]);
  const { user } = useAuth();
  const { members, loading } = useAccountMembers(true);

  return (
    <>
      <PageHeader title={t("dashboard:settings.team.title")} />
      <MemberTable headers={[t("dashboard:settings.team.person"), t("dashboard:settings.team.role"), t("dashboard:settings.team.state"), t("dashboard:settings.team.options")]} loading={loading}>
        {members.map((member) => (
          <MemberRow
            key={member.user_id}
            name={member.name ?? member.email ?? member.user_id}
            email={member.email ?? ""}
            role={t(`dashboard:settings.team.roles.${member.role}`, { defaultValue: member.role })}
            state="active"
            isYou={member.user_id === user?.id}
            labels={{
              you: t("dashboard:settings.team.you"),
              states: { active: t("dashboard:settings.team.statusActive"), away: t("dashboard:settings.team.statusAway"), invited: t("dashboard:settings.team.statusInvited") },
              options: "",
              changeRole: "",
              remove: "",
              confirmRemove: "",
              confirm: "",
              resend: "",
              cancelInvitation: "",
            }}
          />
        ))}
      </MemberTable>
    </>
  );
}

// ── Integrations ──────────────────────────────────────────────────────────────

function IntegrationsSection({ onViewChange }: { onViewChange: (view: AppView) => void }) {
  const { t } = useTranslation(["dashboard"]);
  const { accountId } = useAuth();
  const [connected, setConnected] = useState<{ id: string; email: string }[] | null>(null);

  useEffect(() => {
    if (!accountId) return;
    let cancelled = false;
    listChannels(accountId)
      .then((res) => (res.ok ? res.json() : { channels: [] }))
      .then((body: { channels?: { id: string; email_address: string; is_active: boolean }[] }) => {
        if (!cancelled) setConnected((body.channels ?? []).filter((channel) => channel.is_active).map((channel) => ({ id: channel.id, email: channel.email_address })));
      })
      .catch(() => { if (!cancelled) setConnected([]); });
    return () => { cancelled = true; };
  }, [accountId]);

  const labels = {
    beta: "BETA",
    connected: t("dashboard:settings.integrations.connected"),
    soon: t("dashboard:settings.integrations.comingSoon"),
    connect: t("dashboard:settings.integrations.connect"),
    connecting: "…",
    reconnect: t("dashboard:settings.integrations.connect"),
    configure: t("dashboard:settings.integrations.configure"),
    requestAccess: t("dashboard:settings.integrations.requestAccess"),
    requested: t("dashboard:settings.integrations.requested"),
  };

  const gmailConnected = (connected?.length ?? 0) > 0;

  return (
    <>
      <PageHeader title={t("dashboard:settings.integrations.title")} description={t("dashboard:settings.integrations.subtitle")} />
      <Box grid gridTemplateColumns="repeat(auto-fit, minmax(min(360px, 100%), 1fr))" gap={12}>
        <IntegrationCard
          name="Gmail"
          initial="G"
          tileColor={tokens["color.avatar-coral"]}
          status={gmailConnected ? "connected" : "available"}
          description={gmailConnected ? connected?.map((channel) => channel.email).join(" · ") : t("dashboard:settings.integrations.gmailDescription")}
          labels={labels}
          onConfigure={() => onViewChange("channels")}
          onConnect={() => onViewChange("channels")}
        />
        <IntegrationCard
          name="WhatsApp"
          initial="W"
          tileColor={tokens["color.avatar-green"]}
          status="soon"
          description={t("dashboard:settings.integrations.whatsappDescription")}
          labels={labels}
        />
      </Box>

      <Text tag="h2" fontSize={15} fontWeight={600} margin={0} marginTop={8} color={tokens["text.primary"]} display="block">
        {t("dashboard:settings.integrations.channelsTitle")}
      </Text>
      <SettingsCard rows>
        <SettingsRow title={t("dashboard:settings.integrations.emailInboxes")} description={t("dashboard:settings.integrations.emailInboxesDesc")}>
          <Button variant="link" iconEnd={<Icon name="right" size={12} color={tokens["accent.ink"]} />} onPress={() => onViewChange("channels")}>
            {t("dashboard:settings.integrations.manage")}
          </Button>
        </SettingsRow>
      </SettingsCard>
    </>
  );
}

// ── Operational SLA (KAI-168) ─────────────────────────────────────────────────

type Priority = "P1" | "P2" | "P3";

interface PrioritySlaRow {
  priority: Priority;
  maxResponseSeconds: number;
  minResponseSeconds: number;
  riskAlertSeconds: number;
  escalationSeconds: number;
}

const PRIORITY_ORDER: Priority[] = ["P1", "P2", "P3"];
const FIELD_OF: Record<SlaPolicyKey, keyof Omit<PrioritySlaRow, "priority">> = {
  maximum: "maxResponseSeconds",
  minimum: "minResponseSeconds",
  alert: "riskAlertSeconds",
  escalation: "escalationSeconds",
};

const secondsToMinutes = (seconds: number) => Math.round(seconds / 60);
const minutesToSeconds = (minutes: number) => Math.round(minutes * 60);

function OperationalSlaSection() {
  const { t } = useTranslation(["dashboard"]);
  const [rows, setRows] = useState<PrioritySlaRow[] | null>(null);
  const [saved, setSaved] = useState<PrioritySlaRow[] | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | undefined>();

  useEffect(() => {
    let cancelled = false;
    getOperationalSlaConfig()
      .then((res) => res.json())
      .then((body: { config: PrioritySlaRow[] }) => {
        if (!cancelled) {
          setRows(body.config);
          setSaved(body.config);
        }
      })
      .catch(() => { if (!cancelled) setError(t("dashboard:settings.savedError")); });
    return () => { cancelled = true; };
  }, [t]);

  function update(priority: Priority, key: SlaPolicyKey, minutes: number) {
    setRows((prev) => (prev ? prev.map((row) => (row.priority === priority ? { ...row, [FIELD_OF[key]]: minutesToSeconds(minutes) } : row)) : prev));
  }

  const valuesOf = (row: PrioritySlaRow) => ({
    minimum: secondsToMinutes(row.minResponseSeconds),
    alert: secondsToMinutes(row.riskAlertSeconds),
    escalation: secondsToMinutes(row.escalationSeconds),
    maximum: secondsToMinutes(row.maxResponseSeconds),
  });
  const allOrdered = rows?.every((row) => isSlaOrderValid(valuesOf(row))) ?? false;
  const changed = JSON.stringify(rows) !== JSON.stringify(saved);

  async function save() {
    if (!rows) return;
    setSaving(true);
    setError(undefined);
    try {
      const res = await saveOperationalSlaConfig(rows);
      if (!res.ok) { setError(t("dashboard:settings.savedError")); return; }
      setSaved(rows);
    } catch {
      setError(t("dashboard:settings.savedError"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader title={t("dashboard:settings.nav.sla")} description={t("dashboard:settings.sla.subtitle")} />
      {PRIORITY_ORDER.map((priority) => {
        const row = rows?.find((r) => r.priority === priority);
        return (
          <SlaPolicyCard
            key={priority}
            priority={priority}
            title={t(`dashboard:settings.sla.priority${priority}`)}
            loading={!row}
            values={row ? valuesOf(row) : { minimum: 0, alert: 0, escalation: 0, maximum: 0 }}
            onChange={(key, value) => update(priority, key, value)}
            labels={{
              unit: t("dashboard:settings.sla.unitMinutes"),
              maximum: t("dashboard:settings.sla.fieldMax"),
              minimum: t("dashboard:settings.sla.fieldMin"),
              alert: t("dashboard:settings.sla.fieldRisk"),
              escalation: t("dashboard:settings.sla.fieldEscalation"),
              legend: { minimum: t("dashboard:settings.sla.legendMin"), alert: t("dashboard:settings.sla.legendAlert"), escalation: t("dashboard:settings.sla.legendEscalation"), breach: t("dashboard:settings.sla.legendBreach") },
              orderError: t("dashboard:settings.sla.orderError"),
            }}
          />
        );
      })}
      <PageFormFooter
        onDiscard={() => setRows(saved)}
        onSave={save}
        canSave={!!rows && changed && allOrdered}
        saving={saving}
        error={error}
        labels={{ discard: t("dashboard:settings.discard"), save: t("dashboard:settings.saveChanges") }}
      />
    </>
  );
}

// ── Security ──────────────────────────────────────────────────────────────────

function SecuritySection({ onViewChange }: { onViewChange: (view: AppView) => void }) {
  const { t } = useTranslation(["dashboard"]);
  const { user } = useAuth();
  const hasPassword = user?.identities?.some((id) => id.provider === "email") ?? false;

  return (
    <>
      <PageHeader title={t("dashboard:settings.security.title")} />
      <SettingsCard rows>
        <SettingsRow
          title={t("dashboard:settings.security.passwordLabel")}
          description={hasPassword ? t("dashboard:settings.security.passwordActiveDesc") : t("dashboard:settings.security.passwordNoneDesc")}
        >
          <Button onPress={() => onViewChange("change-password")}>
            {hasPassword ? t("dashboard:settings.security.changePassword") : t("dashboard:settings.security.setPassword")}
          </Button>
        </SettingsRow>
        <SettingsRow divider title={t("dashboard:settings.security.twoFaLabel")} description={t("dashboard:settings.security.twoFaDesc")}>
          <Text font="mono" fontSize={10} textTransform="uppercase" color={tokens["text.tertiary"]}>
            {t("dashboard:settings.security.comingSoon")}
          </Text>
        </SettingsRow>
      </SettingsCard>
    </>
  );
}

// ── Sections without a design ─────────────────────────────────────────────────

function PendingSection({ title }: { title: string }) {
  const { t } = useTranslation(["dashboard"]);
  return (
    <>
      <PageHeader title={title} />
      <EmptyState variant="pending" title={t("dashboard:settings.pendingReference", { title })} />
    </>
  );
}

// ── Root component ────────────────────────────────────────────────────────────

export function ProfileSettings({ onViewChange }: Props) {
  const { profile, accountId } = useAuth();
  const { t } = useTranslation(["dashboard"]);
  const [section, setSection] = useState<SettingsSection>("workspace");
  const { phone, queueDrawer } = useBreakpoints();
  const navItems = buildNavItems(t);

  return (
    <Box flexGrow={1} flexShrink={1} flexBasis="0%" minHeight={0} display="flex" flexDirection={phone || queueDrawer ? "column" : "row"} overflow="hidden">
      <SettingsNav title={t("dashboard:settings.navHeading")}>
        {navItems.map((item) => (
          <NavItem key={item.id} variant="settings" icon={item.icon} label={item.label} active={section === item.id} onPress={() => setSection(item.id)} />
        ))}
      </SettingsNav>
      <PageFrame narrow>
        {!profile ? (
          <SettingsCard>
            {[0, 1, 2].map((row) => <Skeleton key={row} height={32} />)}
          </SettingsCard>
        ) : (
          <>
        {section === "workspace" && <WorkspaceSection key={accountId ?? "pending"} />}
        {section === "team" && <TeamSection />}
        {section === "integrations" && <IntegrationsSection onViewChange={onViewChange} />}
        {section === "triage" && <PendingSection title={t("dashboard:settings.nav.triage")} />}
        {section === "sla" && <OperationalSlaSection />}
        {section === "security" && <SecuritySection onViewChange={onViewChange} />}
        {section === "billing" && <PendingSection title={t("dashboard:settings.nav.billing")} />}
        {section === "api" && <PendingSection title={t("dashboard:settings.nav.api")} />}
          </>
        )}
      </PageFrame>
    </Box>
  );
}
