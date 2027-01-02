import { tokens } from "@kairo/tokens";
import * as React from "react";
import { useTranslation } from "react-i18next";
import { TemplatePicker, type TemplatePreviewVars } from "./template-picker";
import { useAppCommands } from "@/lib/app-commands";
import { isCommandOffered } from "@/lib/command-availability";
import { KEYBOARD_COMMANDS_ENABLED } from "@/lib/panel-flags";
import { useTriageStore } from "@kairo/client-core/stores/triage-store";
import { replyToTicket, addTicketNote, setTicketStatus } from "@kairo/client-core/endpoints";
import { isFlagEnabled } from "@/lib/feature-flags";
import { INTERNAL_NOTES_ENABLED } from "@/lib/internal-notes-flags";
import { useAccountMembers, filterMembers, type AccountMember } from "@kairo/client-core/hooks/use-account-members";
import {
  findActiveMentionQuery,
  insertMentionToken,
  extractMentionUserIds,
  removeMentionToken,
} from "@kairo/client-core/note-mentions";
import { TeamOnlyChip } from "./triage/note-primitives";
import { AttachmentChip, Button, Composer, Icon, IconButton, MentionChip, MentionMenu, Text, type SendOption, SuggestedReplyNotice, useMinWidth, EditableDraft } from "@kairo/ui";
import { useSuperpowersVisibility } from "@/hooks/use-superpowers-visibility";
import { useReplyDraft } from "@/hooks/use-reply-draft";
import { useAuth } from "@kairo/client-core/auth";
import { ATTACHMENTS_MAX_BYTES, ATTACHMENTS_MAX_FILES, fileSize, toReplyAttachment } from "@kairo/client-core/attachments";
import { useMailboxHealth } from "@kairo/client-core/hooks/use-mailbox-health";
import type { ThreadMessage } from "@kairo/client-core/hooks/use-ticket-thread";
import type { TicketStatus } from "@kairo/types";

// KAI-232 — how many member suggestions the @mention dropdown shows at once.
const MENTION_SUGGESTION_LIMIT = 6;

// KAI-232 — note length cap, mirroring the API's InternalNoteSchema. The
// counter only appears near the limit so it isn't noise while writing.
const NOTE_MAX_LENGTH = 2000;
const NOTE_COUNTER_THRESHOLD = 1800;

// Same flag that gates the right-panel Escalation tab (ai-assistant.tsx).
const escalateTabEnabled = isFlagEnabled(import.meta.env.VITE_FF_ENABLE_ESCALATE_TAB);

// ---------------------------------------------------------------------------
// Compose mode — "reply" sends to customer; "note" = internal-only
// ---------------------------------------------------------------------------

type ComposeMode = "reply" | "note";

/** Unsent text by ticket, so switching ticket and coming back finds the draft where it was left. */
const savedComposers = new Map<string, { draft: string; mode: ComposeMode }>();

// ---------------------------------------------------------------------------
// Lifecycle action buttons
// ---------------------------------------------------------------------------

type TicketAction = "reconocer" | "resolver";

const ACTION_CONFIG: Record<
  TicketAction,
  { labelKey: string; defaultLabel: string; status: TicketStatus; icon: "check" | "resolve"; iconColor: string; keyHint: string }
> = {
  reconocer: { labelKey: "replyBar.actionReconocer", defaultLabel: "Acknowledge", status: "in_progress", icon: "check",   iconColor: "var(--kairo-color-accent)", keyHint: "A" },
  resolver:  { labelKey: "replyBar.actionResolver",  defaultLabel: "Resolve",     status: "resolved",    icon: "resolve", iconColor: "var(--kairo-color-ok)", keyHint: "R" },
};

// KAI-191 — statuses in which the Escalate action is offered. Exhaustive
// over TicketStatus so a new status forces an explicit decision here.
const IS_ESCALATABLE_STATUS: Record<TicketStatus, boolean> = {
  open: true,
  in_progress: true,
  reopened: true,
  awaiting_customer: true,
  resolved: false,
  ai_resolved: false,
  escalated: false,
  closed: false,
};

const ESCALATABLE_STATUSES: TicketStatus[] = (
  Object.entries(IS_ESCALATABLE_STATUS) as [TicketStatus, boolean][]
)
  .filter(([, escalatable]) => escalatable)
  .map(([status]) => status);

// ---------------------------------------------------------------------------
// ReplyBar
// ---------------------------------------------------------------------------

interface ReplyBarProps {
  /** Called with the optimistic message returned by POST /reply (202, KAI-114 outbox). */
  onReplyQueued?: (message: ThreadMessage) => void;
}

/** Below this width the workspace is a phone. */
const PHONE_BREAKPOINT = parseInt(tokens["layout.breakpoint-mobile"], 10);

export function ReplyBar({ onReplyQueued }: ReplyBarProps) {
  const { t } = useTranslation("dashboard");
  const wide = useMinWidth(PHONE_BREAKPOINT);
  const { user } = useAuth();
  const [files, setFiles] = React.useState<{ file: File; tooLarge: boolean }[]>([]);
  const noChannel = useMailboxHealth().state === "none";
  const selectedTicketId = useTriageStore((s) => s.selectedTicketId);
  const tickets = useTriageStore((s) => s.tickets);
  const aiSuggestedReply = useTriageStore((s) => s.aiSuggestedReply);
  const suggestedReplyUndo = useTriageStore((s) => s.suggestedReplyUndo);
  const clearSuggestedReply = useTriageStore((s) => s.clearSuggestedReply);
  const setSuggestedReply = useTriageStore((s) => s.setSuggestedReply);
  const updateClassification = useTriageStore((s) => s.updateClassification);
  const requestPanelTab = useTriageStore((s) => s.requestPanelTab);

  const ticket = tickets.find((t) => t.id === selectedTicketId) ?? null;
  const replyDraft = useReplyDraft(selectedTicketId);
  const { hidden: superpowersHidden } = useSuperpowersVisibility();
  const contextTab = useAppCommands((s) => s.contextTab);
  const currentStatus = ticket?.status ?? "open";

  // KAI-115: client-side template variable context (best-effort; server does authoritative render)
  const templatePreviewVars: TemplatePreviewVars = React.useMemo(() => ({
    "ticket.id": selectedTicketId?.substring(0, 8) ?? "",
    "ticket.asunto": (ticket as { subject?: string } | null)?.subject ?? "",
    "cliente.email": (ticket as { from_email?: string } | null)?.from_email ?? "",
  }), [selectedTicketId, ticket]);

  // ---------------------------------------------------------------------------
  // Core state
  // ---------------------------------------------------------------------------
  const [mode, setMode] = React.useState<ComposeMode>("reply");
  const [draft, setDraft] = React.useState("");
  const [sending, setSending] = React.useState(false);
  const [sendError, setSendError] = React.useState<string | null>(null);
  const [sendSuccess, setSendSuccess] = React.useState(false);
  const [showAiBanner, setShowAiBanner] = React.useState(false);
  const [actionLoading, setActionLoading] = React.useState<TicketAction | null>(null);

  // ---------------------------------------------------------------------------
  // KAI-232 — @mention autocomplete (note mode only)
  // ---------------------------------------------------------------------------
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  const lastInsert = React.useRef<{ before: string; inserted: string } | null>(null);
  const [mentionQuery, setMentionQuery] = React.useState<{ query: string; start: number } | null>(null);
  const [mentionIndex, setMentionIndex] = React.useState(0);

  // Members load lazily — only once the agent actually opens note mode.
  const noteMode = INTERNAL_NOTES_ENABLED && mode === "note";
  const { members, loading: membersLoading } = useAccountMembers(noteMode);

  // "New note" in the right-panel Notes tab: switch to note mode and focus.
  const composeNoteRequests = useTriageStore((s) => s.composeNoteRequests);
  React.useEffect(() => {
    if (composeNoteRequests === 0 || !INTERNAL_NOTES_ENABLED) return;
    setMode("note");
    setShowAiBanner(false);
    textareaRef.current?.focus();
  }, [composeNoteRequests]);

  // Pool = everyone but the author; matches = the visible slice of it. Both are
  // needed so the dropdown can show an honest "n of N".
  const mentionPool = React.useMemo(
    () =>
      mentionQuery
        ? filterMembers(members, mentionQuery.query, Number.MAX_SAFE_INTEGER, user?.id ?? null)
        : [],
    [members, mentionQuery, user?.id],
  );
  const mentionMatches = React.useMemo(
    () => mentionPool.slice(0, MENTION_SUGGESTION_LIMIT),
    [mentionPool],
  );

  // Stays open with no matches so the "no members found" state can show the
  // query back (spec C6); only Enter is inert in that state.
  const mentionOpen = noteMode && mentionQuery !== null;

  // Chips for members already mentioned in the draft — the raw token is not
  // readable in a plain textarea, so this is what confirms who was tagged.
  const draftMentions: AccountMember[] = React.useMemo(() => {
    if (!noteMode) return [];
    const ids = extractMentionUserIds(draft);
    return ids
      .map((id) => members.find((m) => m.user_id === id))
      .filter((m): m is AccountMember => Boolean(m));
  }, [draft, members, noteMode]);

  function removeMention(userId: string) {
    setDraft((current) => removeMentionToken(current, userId));
    textareaRef.current?.focus();
  }

  // Re-evaluate the mention context after any draft/caret change.
  function syncMentionQuery(value: string, caret: number) {
    if (!noteMode) {
      setMentionQuery(null);
      return;
    }
    const active = findActiveMentionQuery(value, caret);
    setMentionQuery(active);
    setMentionIndex(0);
  }

  function applyMention(member: AccountMember) {
    if (!mentionQuery) return;
    const el = textareaRef.current;
    const caret = el?.selectionStart ?? draft.length;
    const { value, caret: nextCaret } = insertMentionToken(
      draft,
      mentionQuery.start,
      caret,
      member.user_id,
    );
    setDraft(value);
    setMentionQuery(null);
    setMentionIndex(0);
    // Restore focus and put the caret right after the inserted token.
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(nextCaret, nextCaret);
    });
  }

  // ---------------------------------------------------------------------------
  // AI banner
  // ---------------------------------------------------------------------------
  const composerPrefill = useTriageStore((s) => s.composerPrefill);
  const setComposerPrefill = useTriageStore((s) => s.setComposerPrefill);
  React.useEffect(() => {
    // The Awaiting customer view opens a ticket with a follow-up already written.
    if (composerPrefill !== null) {
      setMode("reply");
      setDraft(composerPrefill);
      setShowAiBanner(false);
      setSendError(null);
      setSendSuccess(false);
      setComposerPrefill(null);
      return;
    }
    if (!aiSuggestedReply?.trim()) return;
    setDraft((current) => {
      lastInsert.current = { before: current, inserted: aiSuggestedReply };
      return aiSuggestedReply;
    });
    requestAnimationFrame(() => textareaRef.current?.focus());
    setShowAiBanner(true);
    setSendError(null);
    setSendSuccess(false);
    clearSuggestedReply();
    // AI drafts are always for reply mode
    setMode("reply");
  }, [aiSuggestedReply, clearSuggestedReply, composerPrefill, setComposerPrefill]);

  // Takes an inserted suggestion back, unless the agent has edited it since.
  React.useEffect(() => {
    const insert = lastInsert.current;
    if (!suggestedReplyUndo || !insert) return;
    lastInsert.current = null;
    setDraft((current) => (current === insert.inserted ? insert.before : current));
    setShowAiBanner(false);
  }, [suggestedReplyUndo]);

  // Reset draft + error when switching between different tickets.
  // Uses a ref to compare previous vs current so we only reset on actual ticket
  // transitions (not on initial mount, and not when an AI suggestion lands in
  // the same render batch as a ticket selection).
  // What was being written on the ticket left behind is kept and comes back with it.
  const prevTicketIdRef = React.useRef<string | null>(null);
  const composerNow = React.useRef({ draft, mode });
  React.useEffect(() => { composerNow.current = { draft, mode }; });
  React.useEffect(() => {
    const prev = prevTicketIdRef.current;
    prevTicketIdRef.current = selectedTicketId;
    // Only reset when genuinely switching away from a ticket that was open
    if (prev !== null && prev !== selectedTicketId) {
      if (composerNow.current.draft.trim()) savedComposers.set(prev, composerNow.current);
      else savedComposers.delete(prev);
      const saved = selectedTicketId ? savedComposers.get(selectedTicketId) : undefined;
      setDraft(saved?.draft ?? "");
      setSendError(null);
      setSendSuccess(false);
      setShowAiBanner(false);
      setFiles([]);
      setMode(saved?.mode ?? "reply");
    }
  }, [selectedTicketId]);

  // ---------------------------------------------------------------------------
  // Template select
  // ---------------------------------------------------------------------------
  function handleTemplateSelect(content: string) {
    if (draft.trim()) {
      if (!window.confirm(t("templatePicker.confirmOverwrite"))) return;
    }
    // KAI-115: apply known variables client-side so the agent sees a realistic draft
    const resolved = content.replace(/\{\{([^}]+)\}\}/g, (match, key: string) => {
      const k = key.trim().toLowerCase() as keyof TemplatePreviewVars;
      return templatePreviewVars[k] ?? match;
    });
    setDraft(resolved);
    setSendError(null);
    setSendSuccess(false);
    setShowAiBanner(false);
  }

  // ---------------------------------------------------------------------------
  // Send reply
  // ---------------------------------------------------------------------------
  /** Files that no longer fit stay listed with the reason and are not sent. */
  function addFiles(chosen: File[]) {
    setSendError(null);
    setFiles((current) => {
      let total = current.reduce((sum, entry) => sum + (entry.tooLarge ? 0 : entry.file.size), 0);
      let count = current.filter((entry) => !entry.tooLarge).length;
      return [...current, ...chosen.map((file) => {
        const tooLarge = total + file.size > ATTACHMENTS_MAX_BYTES || count >= ATTACHMENTS_MAX_FILES;
        if (!tooLarge) { total += file.size; count += 1; }
        return { file, tooLarge };
      })];
    });
  }

  async function handleSend(resolveAfter = false) {
    if (!draft.trim() || !selectedTicketId || sending) return;
    setSending(true);
    setSendError(null);
    setSendSuccess(false);

    try {
      const attachments = await Promise.all(files.filter((entry) => !entry.tooLarge).map((entry) => toReplyAttachment(entry.file)));
      const res = await replyToTicket(selectedTicketId, draft, resolveAfter ? "resolve" : "reply", attachments);

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        const code = (body as { code?: string }).code ?? "";
        const msg =
          code === "GMAIL_TOKEN_EXPIRED"
            ? t("replyBar.errorTokenExpired")
            : code === "NO_GMAIL_INTEGRATION"
              ? t("replyBar.errorNoGmail")
              : t("replyBar.errorGeneric");
        setSendError(msg);
        return;
      }

      const body = await res.json().catch(() => null) as { message?: ThreadMessage; status?: string } | null;
      if (body?.message) onReplyQueued?.(body.message);

      // Reflect the server's auto-transition (open/in_progress → awaiting_customer)
      // so the ticket leaves the main triage list and moves to "awaiting customer".
      if (body?.status) updateClassification(selectedTicketId, { status: body.status } as never);

      setDraft("");
      setFiles([]);
      setSendSuccess(true);
      setShowAiBanner(false);
      clearSuggestedReply();
      // The ticket has left the triage queue (awaiting_customer / resolved);
      // TicketDetail clears the selection after a short delay once it notices.
    } catch {
      setSendError(t("replyBar.errorGeneric"));
    } finally {
      setSending(false);
    }
  }

  // ---------------------------------------------------------------------------
  // Send internal note
  // ---------------------------------------------------------------------------
  async function handleSendNote() {
    if (!draft.trim() || !selectedTicketId || sending) return;
    setSending(true);
    setSendError(null);
    setSendSuccess(false);

    try {
      const res = await addTicketNote(selectedTicketId, draft);

      if (!res.ok) {
        setSendError(t("replyBar.errorGeneric"));
        return;
      }

      const body = await res.json().catch(() => null) as { note?: ThreadMessage } | null;
      if (body?.note) onReplyQueued?.(body.note);

      setDraft("");
      setSendSuccess(true);
    } catch {
      setSendError(t("replyBar.errorGeneric"));
    } finally {
      setSending(false);
    }
  }

  // ---------------------------------------------------------------------------
  // Patch status helper
  // ---------------------------------------------------------------------------
  async function patchStatus(status: string) {
    if (!selectedTicketId) return;
    const ticketId = selectedTicketId;
    try {
      const res = await setTicketStatus(ticketId, status);
      if (res.ok) {
        // Deselect-after-delay lives in TicketDetail, not here — this
        // component unmounts the instant status goes read-only.
        const body = await res.json() as { ticket?: { status?: string } };
        if (body.ticket?.status) updateClassification(ticketId, body.ticket as never);
      }
    } catch {
      // silent — status is best-effort
    }
  }

  // ---------------------------------------------------------------------------
  // Lifecycle actions (Reconocer / Resolver)
  // ---------------------------------------------------------------------------
  async function handleAction(action: TicketAction) {
    if (!selectedTicketId || actionLoading) return;
    setActionLoading(action);
    await patchStatus(ACTION_CONFIG[action].status);
    setActionLoading(null);
  }

  // ---------------------------------------------------------------------------
  // Keyboard
  // ---------------------------------------------------------------------------
  function handleKeyDown(e: { key: string; preventDefault: () => void }) {
    // KAI-232: while the mention dropdown is open it owns the arrow keys,
    // Enter/Tab (select) and Escape (dismiss) — send shortcuts still work.
    if (mentionOpen) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setMentionIndex((i) => (i + 1) % mentionMatches.length);
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setMentionIndex((i) => (i - 1 + mentionMatches.length) % mentionMatches.length);
        return;
      }
      if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault();
        const picked = mentionMatches[mentionIndex];
        if (picked) applyMention(picked);
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        setMentionQuery(null);
        return;
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Derived
  // ---------------------------------------------------------------------------
  const canSend = !!draft.trim() && !!selectedTicketId && !sending;
  // KAI-232: with the internal-notes flag OFF the composer is reply-only —
  // the mode selector is not rendered, and note mode can never be reached.
  const isNote = INTERNAL_NOTES_ENABLED && mode === "note";

  // Lifecycle action buttons (only in reply mode, based on current status)
  const visibleActions: TicketAction[] = !isNote
    ? (currentStatus === "open" || currentStatus === "reopened"
      ? ["reconocer", "resolver"]
      : currentStatus === "in_progress"
        ? ["resolver"]
        : [])
    : [];

  // Show escalate button only for statuses where escalation is valid
  const canEscalate =
    escalateTabEnabled &&
    !isNote &&
    ESCALATABLE_STATUSES.includes(currentStatus as (typeof ESCALATABLE_STATUSES)[number]);

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------
  // A and R from the keyboard (or the command palette) act on the open ticket,
  // unless the action does not apply to its current status. The subscription
  // is renewed on every render so it always sees the current status.
  React.useEffect(
    () =>
      useTriageStore.subscribe((state, previous) => {
        const request = state.ticketActionRequest;
        if (!request || request === previous.ticketActionRequest) return;
        const action: TicketAction = request.action === "acknowledge" ? "reconocer" : "resolver";
        state.clearTicketActionRequest();
        if (visibleActions.includes(action)) void handleAction(action);
      }),
  );

  // The native menu and the command list enable Send only while there is text to send.
  const setComposerEmpty = useAppCommands((state) => state.setComposerEmpty);
  const composerHasText = draft.trim().length > 0;
  React.useEffect(() => {
    setComposerEmpty(!composerHasText);
    return () => setComposerEmpty(true);
  }, [composerHasText, setComposerEmpty]);

  // Send and Send and resolve from the command palette or the native menu.
  React.useEffect(
    () =>
      useTriageStore.subscribe((state, previous) => {
        const request = state.composerRequest;
        if (!request || request === previous.composerRequest) return;
        state.clearComposerRequest();
        if (canSend && !isNote) void handleSend(request.command === "send-resolve");
      }),
  );

  const sendOptions: SendOption[] = [
    { id: "send-resolve", label: t("replyBar.sendAndResolve", "Send & Resolve"), shortcut: "⌘⇧↵", disabled: !canSend, onSelect: () => handleSend(true) },
  ];

  const aiBanner = showAiBanner && !isNote ? (
    <EditableDraft
      badge={t("replyBar.aiBadge", "AI DRAFT")}
      source={t("replyBar.aiDraftSource", "generated from similar cases + KB")}
      regenerateLabel={t("replyBar.regenerate", "Regenerate")}
      onRegenerate={() => { setDraft(""); clearSuggestedReply(); setShowAiBanner(false); }}
      dismissLabel={t("replyBar.dismissSuggestion")}
      onDismiss={() => setShowAiBanner(false)}
      value={draft}
      onChange={(value) => {
        setDraft(value);
        if (sendError) setSendError(null);
        if (sendSuccess) setSendSuccess(false);
      }}
      onSubmit={KEYBOARD_COMMANDS_ENABLED ? () => void handleSend(false) : undefined}
    />
  ) : undefined;

  const lifecycleActions = visibleActions.length > 0 || canEscalate ? (
    <>
      {/* On a phone Acknowledge lives in the status menu. */}
      {visibleActions.filter((action) => wide || action !== "reconocer").map((action) => {
        const cfg = ACTION_CONFIG[action];
        const loading = actionLoading === action;
        return (
          <Button key={action} keyHint={cfg.keyHint} icon={<Icon name={cfg.icon} size={13} color={cfg.iconColor} />} disabled={!!actionLoading} onPress={() => handleAction(action)}>
            {loading ? "…" : t(cfg.labelKey, cfg.defaultLabel)}
          </Button>
        );
      })}
      {canEscalate && (
        <Button keyHint={isCommandOffered("escalate") ? "E" : undefined} icon={<Icon name="escalate" size={13} color="var(--kairo-color-mood)" />} onPress={() => requestPanelTab("escalate")}>
          {t("replyBar.actionEscalar", "Escalate")}
        </Button>
      )}
    </>
  ) : undefined;

  const clientName = ticket?.from_name ?? ticket?.from_email ?? "";
  const hint = isNote
    ? t("replyBar.hintNote")
    : t("replyBar.hintReply", { to: ticket?.from_email ?? "" });

  return (
    <Composer
      mode={isNote ? "note" : "reply"}
      onModeChange={INTERNAL_NOTES_ENABLED ? (next) => {
        setMode(next);
        setSendError(null);
        setSendSuccess(false);
        if (next === "note") setShowAiBanner(false);
      } : undefined}
      value={draft}
      onChange={(value, caret) => {
        setDraft(value);
        syncMentionQuery(value, caret);
        if (sendError) setSendError(null);
        if (sendSuccess) setSendSuccess(false);
      }}
      onFieldSelect={syncMentionQuery}
      onFieldKeyDown={handleKeyDown}
      fieldRef={textareaRef}
      onSend={isNote ? handleSendNote : () => handleSend(false)}
      sending={sending}
      error={sendError}
      onRetry={() => void (isNote ? handleSendNote() : handleSend(false))}
      hint={hint}
      status={sendError || !sendSuccess ? undefined : { tone: "success", text: isNote ? t("replyBar.noteSuccess", "Note added.") : t("replyBar.sendSuccess") }}
      attach={isNote ? undefined : { label: t("ticketDetail.attach"), onFiles: addFiles }}
      attachments={files.length > 0 ? files.map((entry, index) => (
        <AttachmentChip
          key={`${entry.file.name}:${index}`}
          name={entry.file.name}
          detail={fileSize(entry.file.size)}
          error={entry.tooLarge ? t("replyBar.attachmentTooLarge") : undefined}
          disabled={sending}
          removeLabel={t("replyBar.attachmentRemove", { name: entry.file.name, interpolation: { escapeValue: false } })}
          onRemove={() => setFiles((current) => current.filter((other) => other !== entry))}
        />
      )) : undefined}
      tools={
        <>
          {!isNote && (
            <TemplatePicker onSelect={handleTemplateSelect} previewVars={templatePreviewVars}>
              <IconButton label={t("ticketDetail.quickReply")}>
                <Icon name="zap" size={14} color="var(--kairo-color-faint)" />
              </IconButton>
            </TemplatePicker>
          )}
        </>
      }
      noteRow={
        <>
          <TeamOnlyChip />
          {/* KAI-232 spec C7: who this note will notify. The body stores opaque
              tokens, so these chips are the only readable confirmation. */}
          {draftMentions.map((member) => {
            const name = member.name ?? member.email ?? member.user_id;
            return (
              <MentionChip
                key={member.user_id}
                name={name}
                email={member.email}
                seed={member.user_id}
                removeLabel={t("mention.removeChip", { name, defaultValue: "Remove {{name}}" })}
                onRemove={() => removeMention(member.user_id)}
              />
            );
          })}
          <Text fontSize={11.5} color={tokens['color.faint']}>
            {t("replyBar.typeAt")}
          </Text>
        </>
      }
      banner={aiBanner}
      notice={
        // Only while the field is empty and the Assistant, which offers the same draft, is out of view.
        replyDraft.draft && !isNote && !draft.trim() && (superpowersHidden || contextTab !== "assistant") ? (
          <SuggestedReplyNotice
            title={t("replyBar.draftReady")}
            insertLabel={t("replyBar.draftInsert")}
            onInsert={() => { setSuggestedReply(replyDraft.draft!.text); replyDraft.dismiss(); }}
            dismissLabel={t("replyBar.draftDismiss")}
            onDismiss={replyDraft.dismiss}
          />
        ) : undefined
      }
      actions={lifecycleActions}
      sendOptions={sendOptions}
      counter={isNote && draft.length >= NOTE_COUNTER_THRESHOLD ? { text: `${draft.length} / ${NOTE_MAX_LENGTH}`, over: draft.length >= NOTE_MAX_LENGTH } : undefined}
      popover={mentionOpen ? (
        <MentionMenu
          testId="mention-dropdown"
          title={t("mention.header", "Mention")}
          query={mentionQuery?.query ?? ""}
          options={mentionMatches.map((member) => ({ id: member.user_id, name: member.name ?? member.email ?? member.user_id, email: member.email, role: member.role }))}
          activeIndex={mentionIndex}
          // Searching row only on the very first open of the session (spec C5) —
          // once the list is cached, a refresh must not blank the rows.
          loading={membersLoading && members.length === 0}
          onPick={(id) => { const picked = mentionMatches.find((member) => member.user_id === id); if (picked) applyMention(picked); }}
          onHover={setMentionIndex}
          labels={{
            counter: t("mention.counter", { shown: mentionMatches.length, total: mentionPool.length, defaultValue: "{{shown}} of {{total}}" }),
            empty: t("mention.empty"),
            searching: t("mention.searching"),
            keyInsert: t("mention.keyInsert", "insert"),
            keyClose: t("mention.keyClose", "close"),
          }}
        />
      ) : undefined}
      disabled={noChannel && !isNote}
      placeholder={noChannel && !isNote ? t("mailbox.connectToReply") : isNote
        ? t("replyBar.notePlaceholder")
        : t("replyBar.replyPlaceholder", { name: clientName })}
      maxLength={isNote ? NOTE_MAX_LENGTH : undefined}
      labels={{
        modeGroup: t("replyBar.modeLabel", "Composer mode"),
        reply: t("replyBar.modeReply", "Reply"),
        note: t("replyBar.modeNote", "Internal note"),
        textarea: isNote ? t("replyBar.modeNote", "Internal note") : t("replyBar.modeReply", "Reply"),
        placeholder: "",
        send: isNote ? t("replyBar.sendNote", "Add note") : t("ticketDetail.send"),
        sending: isNote ? t("replyBar.sendingNote", "Saving…") : t("replyBar.sending"),
        retry: t("replyBar.retry"),
        sendOptions: t("replyBar.sendOptionsLabel", "More send options"),
        resize: t("replyBar.resize", "Resize composer"),
      }}
    />
  );
}
