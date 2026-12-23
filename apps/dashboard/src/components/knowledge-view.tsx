import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { createKbArticle, getKbEvidence, getKnowledgeDrafts, reviewKnowledge } from "@kairo/client-core/endpoints";
import { useAuth } from "@kairo/client-core/auth";
import { ArticleEditor, Button, KnowledgeList, NextStep, PageFrame, Pane, Toast, type KnowledgeRow, type KnowledgeValidation } from "@kairo/ui";
import { formatDate } from "@/lib/date-format";
import { useAppCommands } from "@/lib/app-commands";

type Tab = "drafts" | "published";

interface Article {
  id: string;
  kind: "article" | "learning";
  versionId: string;
  evidence?: string[];
  title: string;
  content: string;
  tags: string[] | null;
  is_published: boolean | null;
  updated_at: string | null;
  origin?: "email" | "first_review" | null;
  reasons?: string[];
}

const NEW = "new";
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

const KIND_KEYS = { business_fact: "knowledgeView.kinds.business_fact", policy: "knowledgeView.kinds.policy", exception: "knowledgeView.kinds.exception", article: "knowledgeView.kinds.article" } as const;
const SOURCE_KEYS = { email: "knowledgeView.sources.email", first_review: "knowledgeView.sources.first_review" } as const;
/** Warnings of the validation line, the most serious first. */
const WARNINGS = [
  ["invalid_source_quote", "knowledgeView.validation.quoteMismatch"],
  ["business_context_conflict", "knowledgeView.validation.conflict"],
  ["unsupported_claim", "knowledgeView.validation.unsupported"],
  ["insufficient_evidence", "knowledgeView.validation.unsupported"],
] as const;
const NOTE_KEYS = {
  business_context_missing: "knowledgeView.reasons.business_context_missing",
  source_truncated: "knowledgeView.reasons.source_truncated",
  approved_knowledge_unavailable: "knowledgeView.reasons.approved_knowledge_unavailable",
} as const;

const kindOf = (article: Article) => (article.tags ?? []).find((tag) => tag.startsWith("type:"))?.slice(5) ?? "";
const isProposal = (article: Article) => article.kind === "learning" || (article.tags ?? []).includes("ai-draft");

export function KnowledgeView() {
  const { t } = useTranslation("dashboard");
  const { user } = useAuth();

  const [tab, setTab] = useState<Tab>("drafts");
  const [query, setQuery] = useState("");
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [busy, setBusy] = useState<"save" | "publish" | null>(null);
  const [error, setError] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [quotes, setQuotes] = useState<{ id: string; quotes: string[] } | null>(null);
  const [quotesFailed, setQuotesFailed] = useState<string | null>(null);
  const [now] = useState(() => Date.now());
  const [attempt, setAttempt] = useState(0);

  const load = useCallback(async () => {
    const res = await getKnowledgeDrafts();
    if (!res.ok) throw new Error(String(res.status));
    const json: { articles: Article[] } = await res.json();
    setArticles(json.articles ?? []);
    setLoadError(false);
    // A source preview asked for one of these articles.
    const { articleRequest, clearArticleRequest } = useAppCommands.getState();
    if (!articleRequest) return;
    clearArticleRequest();
    const asked = json.articles?.find((article) => article.id === articleRequest);
    if (!asked) return;
    setTab(asked.is_published ? "published" : "drafts");
    setSelectedId(asked.id);
    setTitle(asked.title ?? "");
    setContent(asked.content ?? "");
  }, []);

  useEffect(() => {
    if (!user) return;
    load()
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));
  }, [user, load, attempt]);

  const selected = articles.find((a) => a.id === selectedId) ?? null;
  const writing = selectedId === NEW;
  // An article keeps its citations in the record of its evidence; a learning carries them.
  const needsQuotes = selected?.kind === "article" && (selected.tags ?? []).some((tag) => tag.startsWith("source-message:"));
  const quotesOf = needsQuotes ? selected.id : null;

  useEffect(() => {
    if (!quotesOf) return;
    let active = true;
    getKbEvidence(quotesOf)
      .then(async (res) => {
        if (!res.ok) throw new Error("evidence_unavailable");
        const data: { evidence: string[] } = await res.json();
        if (active) setQuotes({ id: quotesOf, quotes: data.evidence });
      })
      .catch(() => { if (active) setQuotesFailed(quotesOf); });
    return () => { active = false; };
  }, [quotesOf]);

  const open = (article: Article | null) => {
    setError(false);
    setSelectedId(article?.id ?? NEW);
    setTitle(article?.title ?? "");
    setContent(article?.content ?? "");
  };

  const validationOf = (article: Article): KnowledgeValidation | null => {
    if (!isProposal(article) || article.origin !== "email") return null;
    const warning = WARNINGS.find(([reason]) => article.reasons?.includes(reason));
    return warning ? { tone: "warn", text: t(warning[1]) } : { tone: "ok", text: t("knowledgeView.validation.verified") };
  };
  const classLabelOf = (kind: string) => (Object.hasOwn(KIND_KEYS, kind) ? t(KIND_KEYS[kind as keyof typeof KIND_KEYS]) : null);

  const drafts = useMemo(() => articles.filter((a) => !a.is_published), [articles]);
  const published = useMemo(() => articles.filter((a) => a.is_published), [articles]);
  const byDate = (a: Article, b: Article) => (b.updated_at ?? "").localeCompare(a.updated_at ?? "");
  const recent = drafts.filter((a) => isProposal(a) && a.updated_at && now - new Date(a.updated_at).getTime() < WEEK_MS).sort(byDate);

  const needle = query.trim().toLowerCase();
  const rows: KnowledgeRow[] = (tab === "drafts" ? drafts : published)
    .filter((a) => !needle || a.title.toLowerCase().includes(needle) || a.content.toLowerCase().includes(needle))
    .sort(byDate)
    .map((a) => ({
      id: a.id,
      title: a.title,
      preview: a.content.split("\n").find((line) => line.trim()) ?? "",
      classLabel: classLabelOf(kindOf(a)),
      source: a.origin ? t(SOURCE_KEYS[a.origin]) : null,
      validation: validationOf(a),
      date: formatDate(a.updated_at),
    }));

  const dirty = writing ? title !== "" || content !== "" : selected ? title !== selected.title || content !== selected.content : false;
  const complete = title.trim() !== "" && content.trim() !== "";

  const close = () => { setSelectedId(null); setError(false); };

  /** Runs a change on the item, then reloads the list and closes the editor. */
  const commit = async (kind: "save" | "publish", request: () => Promise<Response>, done?: string) => {
    if (busy) return;
    setBusy(kind);
    setError(false);
    try {
      const res = await request();
      if (!res.ok) throw new Error(String(res.status));
      close();
      setToast(done ?? null);
      await load().catch(() => setLoadError(true));
    } catch {
      setError(true);
    } finally {
      setBusy(null);
    }
  };

  const review = (article: Article, decision: "approved" | "pending_review" | "rejected") =>
    reviewKnowledge(article.id, {
      kind: article.kind,
      versionId: article.versionId,
      decision,
      ...(decision === "rejected" ? {} : { title, content }),
    });
  const write = (isPublished: boolean) => createKbArticle({ title, content, tags: ["type:article"], is_published: isPublished });

  const save = () => {
    if (writing) return void commit("save", () => write(false), t("knowledgeView.saved"));
    if (selected) void commit("save", () => review(selected, selected.is_published ? "approved" : "pending_review"), t("knowledgeView.saved"));
  };
  const publish = () => {
    if (writing) return void commit("publish", () => write(true), t("knowledgeView.publishedToast"));
    if (selected) void commit("publish", () => review(selected, "approved"), t("knowledgeView.publishedToast"));
  };

  const editorOpen = writing || selected !== null;
  const editorName = writing ? t("knowledgeView.add") : selected?.is_published ? t("knowledgeView.editKnowledge") : t("knowledgeView.editDraft");

  return (
    <>
      <Pane kind="page" label={t("knowledgeView.title")}>
        <PageFrame>
          <KnowledgeList<Tab>
            title={t("knowledgeView.title")}
            total={loading || loadError ? null : articles.length}
            countLabel={t("knowledgeView.countLabel", { count: articles.length })}
            description={t("knowledgeView.subtitle")}
            addLabel={t("knowledgeView.add")}
            onAdd={() => open(null)}
            nextStep={
              recent.length > 0 ? (
                <NextStep wide label={t("knowledgeView.nextStep")} regionLabel={t("knowledgeView.nextStep")} title={t("knowledgeView.preparedThisWeek", { count: recent.length })}>
                  <Button variant="white" onPress={() => open(recent[0]!)}>{t("knowledgeView.reviewFirst")}</Button>
                </NextStep>
              ) : undefined
            }
            tabsLabel={t("knowledgeView.title")}
            tab={tab}
            onTab={setTab}
            tabs={[
              { value: "drafts", label: t("knowledgeView.tabDrafts"), count: loading || loadError ? null : drafts.length },
              { value: "published", label: t("knowledgeView.tabPublished"), count: loading || loadError ? null : published.length },
            ]}
            query={query}
            onQuery={setQuery}
            searchLabel={t("knowledgeView.search")}
            columns={{
              knowledge: t("knowledgeView.colKnowledge"),
              kind: t("knowledgeView.colClass"),
              source: t("knowledgeView.colSource"),
              validation: t("knowledgeView.colValidation"),
              date: t("knowledgeView.colDate"),
            }}
            rows={rows}
            onOpen={(id) => { const article = articles.find((a) => a.id === id); if (article) open(article); }}
            selectedId={selectedId}
            loading={loading}
            error={loadError ? { message: t("knowledgeView.loadError"), retryLabel: t("replyBar.retry"), onRetry: () => { setLoading(true); setAttempt((n) => n + 1); } } : undefined}
            empty={
              (tab === "drafts" ? drafts : published).length === 0
                ? tab === "drafts"
                  ? { title: t("knowledgeView.emptyDrafts"), description: t("knowledgeView.emptyDraftsDescription") }
                  : { title: t("knowledgeView.emptyPublished"), description: t("knowledgeView.emptyPublishedDescription") }
                : null
            }
            noResults={t("knowledgeView.noResults")}
          />
        </PageFrame>
      </Pane>

      {editorOpen && (
        // Escape does not leave the editor, so it takes no close handler.
        <Pane kind="editor" label={editorName} open>
          <ArticleEditor
            key={selectedId}
            published={Boolean(selected?.is_published)}
            classLabel={writing ? t("knowledgeView.kinds.article") : classLabelOf(selected ? kindOf(selected) : "")}
            title={title}
            content={content}
            onChange={(patch) => {
              if (patch.title !== undefined) setTitle(patch.title);
              if (patch.content !== undefined) setContent(patch.content);
            }}
            quotes={selected?.kind === "learning" ? selected.evidence : quotes && quotes.id === selectedId ? quotes.quotes : []}
            quotesError={quotesFailed === selectedId && needsQuotes ? t("knowledgeView.evidenceUnavailable") : undefined}
            validation={selected ? validationOf(selected) : null}
            notes={Object.entries(NOTE_KEYS).flatMap(([reason, key]) => (selected?.reasons?.includes(reason) ? [t(key)] : []))}
            saving={busy === "save"}
            publishing={busy === "publish"}
            canSave={complete && dirty}
            canPublish={complete}
            dirty={dirty}
            error={error ? t("knowledgeView.error") : undefined}
            onSave={save}
            onPublish={publish}
            onDiscard={() => {
              if (writing) return close();
              if (selected) void commit("save", () => review(selected, "rejected"));
            }}
            onDelete={() => { if (selected) void commit("save", () => review(selected, "rejected")); }}
            onClose={close}
            labels={{
              title: t("knowledgeView.fieldTitle"),
              content: t("knowledgeView.fieldContent"),
              titlePlaceholder: t("knowledgeView.titlePlaceholder"),
              contentPlaceholder: t("knowledgeView.contentPlaceholder"),
              draft: t("knowledgeView.states.draft"),
              published: t("knowledgeView.states.published"),
              source: t("knowledgeView.sourceTitle"),
              note: t("knowledgeView.note"),
              save: t("knowledgeView.save"),
              publish: t("knowledgeView.publish"),
              discard: t("knowledgeView.discard"),
              delete: t("knowledgeView.delete"),
              close: t("knowledgeView.close"),
              confirm: t("knowledgeView.discardChangesAsk"),
              confirmAction: t("knowledgeView.discard"),
            }}
          />
        </Pane>
      )}

      {toast && <Toast closeLabel={t("knowledgeView.close")} onClose={() => setToast(null)}>{toast}</Toast>}
    </>
  );
}
