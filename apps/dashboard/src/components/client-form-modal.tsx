import { tokens } from "@kairo/tokens";
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Box, Button, Callout, Dialog, Field, FieldInput, FieldSelect, FieldTextarea, Icon, IconButton, Text } from "@kairo/ui";
import { saveClient } from "@kairo/client-core/endpoints";
import type { Client, PlanType, SlaLevel, ContactPerson } from "@/types";
import { mapRow } from "@/components/clients/contact-helpers";

interface Props {
  isOpen: boolean;
  client: Client | null; // null = create, non-null = edit
  onClose: () => void;
  onSaved: (client: Client) => void;
}

interface FormState {
  internal_id: string;
  name: string;
  legal_id: string;
  telephone: string;
  plan_type: PlanType | "";
  sla_level: SlaLevel | "";
  emails: string; // one email per line
  contactPersons: ContactPerson[];
}

const emptyForm: FormState = {
  internal_id: "",
  name: "",
  legal_id: "",
  telephone: "",
  plan_type: "",
  sla_level: "",
  emails: "",
  contactPersons: [],
};

export function ClientFormModal({ isOpen, client, onClose, onSaved }: Props) {
  const { t } = useTranslation("clients");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [baseline, setBaseline] = useState<FormState>(emptyForm);

  useEffect(() => {
    if (!isOpen) return;
    if (client) {
      const loaded: FormState = {
        internal_id: client.internalId,
        name: client.name,
        legal_id: client.legalId ?? "",
        telephone: client.telephone ?? "",
        plan_type: client.plan ?? "",
        sla_level: client.slaLevel ?? "",
        emails: client.authorizedEmails.join("\n"),
        contactPersons: client.contactPersons.map((cp) => ({ ...cp })),
      };
      setForm(loaded);
      setBaseline(loaded);
    } else {
      setForm(emptyForm);
      setBaseline(emptyForm);
    }
    setError(null);
  }, [client, isOpen]);

  if (!isOpen) return null;

  const set = <K extends keyof FormState>(field: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [field]: value }));

  const addPerson = () =>
    setForm((f) => ({
      ...f,
      contactPersons: [...f.contactPersons, { name: "", role: "" }],
    }));

  const removePerson = (i: number) =>
    setForm((f) => ({
      ...f,
      contactPersons: f.contactPersons.filter((_, idx) => idx !== i),
    }));

  const updatePerson = (i: number, field: keyof ContactPerson, value: string) =>
    setForm((f) => ({
      ...f,
      contactPersons: f.contactPersons.map((cp, idx) =>
        idx === i ? { ...cp, [field]: value } : cp
      ),
    }));

  const handleSubmit = async () => {
    if (!form.internal_id.trim() || !form.name.trim()) {
      setError(t("form.requiredError"));
      return;
    }

    setSaving(true);
    setError(null);

    const payload = {
      internal_id: form.internal_id.trim(),
      name: form.name.trim(),
      legal_id: form.legal_id.trim() || null,
      telephone: form.telephone.trim() || null,
      plan_type: form.plan_type || null,
      sla_level: form.sla_level || null,
      authorized_emails: form.emails
        .split("\n")
        .map((e) => e.trim())
        .filter(Boolean),
      contact_persons: form.contactPersons.filter((cp) => cp.name.trim()),
    };

    try {
      const isEdit = client !== null;
      const res = await saveClient(isEdit ? client!.id : null, payload);

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? t("form.saveError"));
        return;
      }

      onSaved(mapRow(data.client as Record<string, unknown>));
      onClose();
    } catch {
      setError(t("form.saveError"));
    } finally {
      setSaving(false);
    }
  };

  const dirty = saving || JSON.stringify(form) !== JSON.stringify(baseline);

  return (
    <Dialog
      open
      onOpenChange={(next) => { if (!next) onClose(); }}
      title={client ? t("form.editTitle") : t("form.createTitle")}
      maxWidth={520}
      dirty={dirty}
      footer={
        <>
          <Button variant="ghost" size="sm" onPress={onClose}>
            {t("form.cancelButton")}
          </Button>
          <Button variant="primary" size="sm" loading={saving} loadingLabel={t("form.savingButton")} onPress={handleSubmit}>
            {t("form.saveButton")}
          </Button>
        </>
      }
    >
      {error && (
        <Callout tone="error">{error}</Callout>
      )}

      {/* Internal ID & Name */}
      <Box grid gridTemplateColumns="1fr 1fr" gap={16}>
        <Field label={`${t("form.internalIdLabel")} *`}>
          <FieldInput
            value={form.internal_id}
            onChangeText={(text) => set("internal_id", text)}
            placeholder={t("form.internalIdPlaceholder")}
            disabled={!!client}
          />
        </Field>
        <Field label={`${t("form.nameLabel")} *`}>
          <FieldInput value={form.name} onChangeText={(text) => set("name", text)} placeholder={t("form.namePlaceholder")} />
        </Field>
      </Box>

      {/* Legal ID & Telephone */}
      <Box grid gridTemplateColumns="1fr 1fr" gap={16}>
        <Field label={t("form.legalIdLabel")}>
          <FieldInput value={form.legal_id} onChangeText={(text) => set("legal_id", text)} placeholder={t("form.legalIdPlaceholder")} />
        </Field>
        <Field label={t("form.telephoneLabel")}>
          <FieldInput value={form.telephone} onChangeText={(text) => set("telephone", text)} placeholder={t("form.telephonePlaceholder")} />
        </Field>
      </Box>

      {/* Plan & SLA */}
      <Box grid gridTemplateColumns="1fr 1fr" gap={16}>
        <Field label={t("form.planLabel")}>
          <FieldSelect value={form.plan_type} onValueChange={(next) => set("plan_type", next as PlanType | "")}>
            <option value="">{t("form.planPlaceholder")}</option>
            <option value="Enterprise">Enterprise</option>
            <option value="Pro">Pro</option>
            <option value="Starter">Starter</option>
          </FieldSelect>
        </Field>
        <Field label={t("form.slaLabel")}>
          <FieldSelect value={form.sla_level} onValueChange={(next) => set("sla_level", next as SlaLevel | "")}>
            <option value="">{t("form.slaPlaceholder")}</option>
            <option value="Critical">{t("form.slaLevels.Critical")}</option>
            <option value="High">{t("form.slaLevels.High")}</option>
            <option value="Standard">{t("form.slaLevels.Standard")}</option>
          </FieldSelect>
        </Field>
      </Box>

      {/* Authorized Emails */}
      <Field label={t("form.authorizedEmailsLabel")}>
        <FieldTextarea
          value={form.emails}
          onChangeText={(text) => set("emails", text)}
          placeholder={t("form.emailPlaceholder")}
          rows={3}
        />
      </Field>

      {/* Contact Persons */}
      <div>
        <Box display="flex" alignItems="center" justifyContent="space-between" marginBottom={8}>
          <Text font="mono" fontSize={10.5} letterSpacing={0.63} textTransform="uppercase" color={tokens['color.faint']}>
            {t("form.contactPersonsLabel")}
          </Text>
          <Button variant="link" icon={<Icon name="plus" size={12} color={tokens['color.accent']} />} onPress={addPerson}>
            {t("form.addPerson")}
          </Button>
        </Box>
        <Box display="flex" flexDirection="column" gap={8}>
          {form.contactPersons.map((cp, i) => (
            <Box key={i} display="flex" gap={8} alignItems="flex-end">
              <Field label={t("form.personNamePlaceholder")} hideLabel>
                <FieldInput value={cp.name} onChangeText={(text) => updatePerson(i, "name", text)} placeholder={t("form.personNamePlaceholder")} />
              </Field>
              <Field label={t("form.personRolePlaceholder")} hideLabel>
                <FieldInput value={cp.role} onChangeText={(text) => updatePerson(i, "role", text)} placeholder={t("form.personRolePlaceholder")} />
              </Field>
              <IconButton label={t("form.removePerson")} onPress={() => removePerson(i)}>
                <Icon name="trash" size={14} color={tokens['color.faint']} />
              </IconButton>
            </Box>
          ))}
        </Box>
      </div>
    </Dialog>
  );
}
