import * as React from "react";
import { useTranslation } from "react-i18next";
import { listTemplates } from "@kairo/client-core/endpoints";
import { SavedReplies } from "@kairo/ui";

interface Template {
  id: string;
  title: string;
  content: string;
  category: string | null;
}

/** Variables used for client-side preview substitution (KAI-115 Templates 2.0). */
export interface TemplatePreviewVars {
  "cliente.nombre"?: string;
  "cliente.email"?: string;
  "ticket.id"?: string;
  "ticket.asunto"?: string;
  "agente.email"?: string;
}

interface TemplatePickerProps {
  onSelect: (content: string) => void;
  children: React.ReactElement<Record<string, unknown>>;
  /** When provided, variables in preview are substituted with real values. */
  previewVars?: TemplatePreviewVars;
}

/** Replace {{key}} placeholders in a string using a partial variable map. */
function applyVars(content: string, vars?: TemplatePreviewVars): string {
  if (!vars) return content;
  return content.replace(/\{\{([^}]+)\}\}/g, (match, key: string) => {
    const k = key.trim().toLowerCase() as keyof TemplatePreviewVars;
    return vars[k] ?? match;
  });
}

/** Returns true if content has any unresolved {{...}} placeholders. */
function hasUnresolvedVars(content: string, vars?: TemplatePreviewVars): boolean {
  const resolved = applyVars(content, vars);
  return /\{\{[^}]+\}\}/.test(resolved);
}

const DUMMY_TEMPLATE_ID = "__dummy-formal-greeting-template";

export function TemplatePicker({ onSelect, children, previewVars }: TemplatePickerProps) {
  const { t, i18n } = useTranslation("dashboard");
  const [open, setOpen] = React.useState(false);
  const [templates, setTemplates] = React.useState<Template[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [search, setSearch] = React.useState("");
  const [hoveredId, setHoveredId] = React.useState<string | null>(null);

  const dummyTemplate = React.useMemo<Template>(
    () => ({
      id: DUMMY_TEMPLATE_ID,
      title: t("templatePicker.dummyFormalGreetingTitle"),
      content: t("templatePicker.dummyFormalGreetingContent"),
      category: t("templatePicker.uncategorized"),
    }),
    [t]
  );

  function withDummyFirst(items: Template[]): Template[] {
    const nonDummyItems = items.filter((item) => item.id !== DUMMY_TEMPLATE_ID);
    return [dummyTemplate, ...nonDummyItems];
  }

  async function fetchTemplates() {
    if (templates.length > 0) return;
    setLoading(true);
    setError(null);
    try {
      const res = await listTemplates(i18n.language);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as { data: Template[] };
      setTemplates(withDummyFirst(json.data ?? []));
    } catch (err) {
      console.warn("[TemplatePicker] fetch failed, using dummy template", err);
      setTemplates(withDummyFirst([]));
      setError(null);
    } finally {
      setLoading(false);
    }
  }

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (next) fetchTemplates();
    if (!next) setSearch("");
  }

  const filtered = templates.filter((tmpl) =>
    tmpl.title.toLowerCase().includes(search.toLowerCase())
  );

  const grouped = filtered.reduce<Record<string, Template[]>>((acc, tmpl) => {
    const key = tmpl.category ?? t("templatePicker.uncategorized");
    (acc[key] ??= []).push(tmpl);
    return acc;
  }, {});

  const hovered = templates.find((tmpl) => tmpl.id === hoveredId);

  return (
    <SavedReplies
      open={open}
      onOpenChange={handleOpenChange}
      search={search}
      onSearchChange={setSearch}
      loading={loading}
      error={error}
      groups={Object.entries(grouped).map(([category, items]) => ({ category, items }))}
      hoveredId={hoveredId}
      onHover={setHoveredId}
      onSelect={(id) => {
        const chosen = templates.find((tmpl) => tmpl.id === id);
        if (!chosen) return;
        onSelect(chosen.content);
        setOpen(false);
      }}
      preview={hovered ? { text: applyVars(hovered.content, previewVars), unresolved: hasUnresolvedVars(hovered.content, previewVars) } : null}
      labels={{
        search: t("templatePicker.searchPlaceholder"),
        loading: t("templatePicker.loading"),
        empty: t("templatePicker.empty"),
        preview: t("templatePicker.preview"),
        previewEmpty: t("templatePicker.previewEmpty"),
        variablesNote: t("templatePicker.varsNote", "Variables restantes se reemplazarán al enviar"),
      }}
    >
      {children}
    </SavedReplies>
  );
}
