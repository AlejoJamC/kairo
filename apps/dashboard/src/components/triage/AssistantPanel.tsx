import { askAccountAssistant, askAssistant } from "@kairo/client-core/endpoints";
import { z } from "zod";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useTriageStore } from "@kairo/client-core/stores/triage-store";
import { EMPTY_CHAT, useAssistantChats, type AssistantAnswer, type AssistantTurn as ChatTurn } from "@kairo/client-core/stores/assistant-chat-store";
import { useAuth } from "@kairo/client-core/auth";
import { useFormatTicketId } from "@kairo/client-core/hooks/use-ticket-id";
import { isTicketReadOnly } from "@kairo/client-core/triage-status";
import { AnswerTurn } from "./assistant-answer";
import { citationsFrom, TOOL_LABELS } from "./assistant-tools";
import { useAppCommands } from "@/lib/app-commands";
import { ASSISTANT_OPEN_CHAT_ENABLED } from "@/lib/panel-flags";
import { AskBox, AssistantEmpty, AssistantHeader, AssistantMark, AssistantTurn, Box, ConversationList, Icon, IconButton, PromptStarters, Text, UserTurn, type IconName, AskBoxFoot } from "@kairo/ui";
import { tokens } from "@kairo/tokens";

/** Requests in flight by conversation: a request outlives a ticket switch and lands in its own chat. */
const inFlight = new Map<string, AbortController>();
/** Turns of the conversation sent along with a question. */
const HISTORY_TURNS = 18;

/** The answers the assistant can be asked for on a ticket, as a starter suggestion or by command. */
const TICKET_QUESTIONS = [
  { id: "summarize", icon: "activity", question: "ai.assistantStarterResume", command: "ai.assistantCommandSummarize", help: "ai.assistantCommandSummarizeHelp" },
  { id: "draft", icon: "pen", question: "ai.assistantStarterDraft", command: "ai.assistantCommandDraft", help: "ai.assistantCommandDraftHelp" },
  { id: "similar", icon: "layers", question: "ai.assistantStarterSimilar", command: "ai.assistantCommandSimilar", help: "ai.assistantCommandSimilarHelp" },
  { id: "policy", icon: "knowledge", question: "ai.assistantStarterKnowledge", command: "ai.assistantCommandPolicy", help: "ai.assistantCommandPolicyHelp" },
] as const satisfies readonly { id: string; icon: IconName; question: string; command: string; help: string }[];

const ACCOUNT_QUESTIONS = [
  { id: "knowledge", icon: "knowledge", question: "ai.assistantAccountStarterKnowledge" },
  { id: "recent", icon: "activity", question: "ai.assistantAccountStarterRecent" },
] as const satisfies readonly { id: string; icon: IconName; question: string }[];

const AssistantResponseSchema = z.object({
  text: z.string(),
  model: z.string(),
  operations: z.array(z.object({
    tool: z.string(), result: z.object({ status: z.enum(['completed', 'proposed', 'failed']),
      data: z.record(z.string(), z.unknown()) }),
  })),
});
const ProposalSchema = z.object({ suggestion: z.string(), proposalId: z.string(), referencedKbArticles: z.array(z.string()) });

// ── Panel ────────────────────────────────────────────────────────────────────
export function AssistantPanel() {
  const { t, i18n } = useTranslation("dashboard");
  const { selectedTicketId, tickets, setSuggestedReply, undoSuggestedReply } = useTriageStore();
  const selectedTicket = tickets.find((tk) => tk.id === selectedTicketId) ?? null;
  // Without a ticket the chat exists only while the open-chat flag is on.
  const accountMode = !selectedTicket && ASSISTANT_OPEN_CHAT_ENABLED;
  const focusPending = useAppCommands((state) => state.assistantFocusPending);
  const clearFocus = useAppCommands((state) => state.clearAssistantFocus);
  const requestFocus = useAppCommands((state) => state.requestAssistantFocus);
  const canGroup = useAppCommands((state) => state.similarGroupAvailable);
  // Without a ticket there is no input to focus: the request ends here.
  useEffect(() => {
    if (focusPending && !selectedTicket && !accountMode) clearFocus();
  }, [focusPending, selectedTicket, accountMode, clearFocus]);

  const { user } = useAuth();
  const formatId = useFormatTicketId();
  const chatKey = `${user?.id ?? "anonymous"}:${selectedTicketId ?? "account"}`;
  const chat = useAssistantChats((state) => state.chats[chatKey]) ?? EMPTY_CHAT;
  const { turns, busy, draft, failed, replacing, past } = chat;
  const openChat = useAssistantChats((state) => state.open);
  const scrollRef = useRef<HTMLDivElement>(null);
  // Each ticket keeps its own conversation: switching loads the one already there instead of starting over.
  useEffect(() => { openChat(chatKey); }, [chatKey, openChat]);

  // Keep the thread scrolled to the latest turn.
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [turns, busy, failed, chatKey]);

  /** Asks `text` after the turns `before`; the answer is appended, or written over the answer `replace`. */
  async function run(text: string, before: ChatTurn[], replace?: number) {
    if (!selectedTicketId && !accountMode) return;
    const key = chatKey;
    const ticketId = selectedTicketId;
    const subject = selectedTicket?.subject ?? '';
    const chats = useAssistantChats.getState();
    const abort = new AbortController();
    inFlight.set(key, abort);
    chats.setFailed(key, false);
    chats.setBusy(key, true, replace);
    const history = before.slice(-HISTORY_TURNS).map((turn) => turn.role === 'u'
      ? { role: 'user' as const, content: turn.text }
      : { role: 'assistant' as const, content: turn.answer.prose.map((block) => block.type === 'p' ? block.text : block.items.join('\n')).join('\n') });
    try {
      const messages = [...history, { role: 'user', content: text }];
      const response = ticketId ? await askAssistant(ticketId, messages, abort.signal) : await askAccountAssistant(messages, abort.signal);
      if (!response.ok) throw new Error('Assistant request failed');
      const result = AssistantResponseSchema.parse(await response.json());
      if (abort.signal.aborted) return;
      const draftOperation = [...result.operations].reverse().find((operation) => operation.tool === 'draft_reply' && operation.result.status === 'proposed');
      const proposal = ProposalSchema.safeParse(draftOperation?.result.data['proposal']);
      const answer: AssistantAnswer = {
        steps: result.operations.map((operation) => ({
          label: t(TOOL_LABELS[operation.tool as keyof typeof TOOL_LABELS] ?? 'ai.assistantToolDecide'),
          detail: t(`ai.assistantOperation_${operation.result.status}`),
        })),
        model: result.model,
        prose: [{ type: 'p', text: result.text }],
        citations: citationsFrom(result.operations, { article: t('ai.assistantSourceArticle'), resolved: t('ai.assistantSourceCase'), ticket: t('ai.assistantSourceTicket'), formatId }),
        ...(proposal.success ? { draft: { subject, body: proposal.data.suggestion } } : {}),
      };
      if (replace === undefined) useAssistantChats.getState().addAnswer(key, answer);
      else useAssistantChats.getState().replaceAnswer(key, replace, answer);
    } catch {
      if (!abort.signal.aborted) useAssistantChats.getState().setFailed(key, true);
    } finally {
      if (inFlight.get(key) === abort) { inFlight.delete(key); useAssistantChats.getState().setBusy(key, false); }
    }
  }

  function ask(text: string) {
    if (busy || (!selectedTicketId && !accountMode)) return;
    useAssistantChats.getState().addQuestion(chatKey, text);
    void run(text, turns);
  }

  /** Writes the latest answer again from the same question. */
  function regenerate() {
    const answer = turns.at(-1);
    const question = turns.at(-2);
    if (busy || answer?.role !== "a" || question?.role !== "u") return;
    void run(question.text, turns.slice(0, -2), answer.id);
  }

  /** Asks again what failed: the unanswered question, or the answer that was being rewritten. */
  function retry() {
    const last = turns.at(-1);
    if (busy) return;
    if (last?.role === "u") void run(last.text, turns.slice(0, -1));
    else regenerate();
  }

  function stop() {
    inFlight.get(chatKey)?.abort();
    inFlight.delete(chatKey);
    useAssistantChats.getState().setBusy(chatKey, false);
  }

  // No ticket selected and no open chat — nothing to reason about yet.
  if (!selectedTicket && !accountMode) {
    return (
      <Text tag="div" display="flex" flexDirection="column" alignItems="center" justifyContent="center" gap={8} height="100%" paddingVertical={32} paddingHorizontal={16} textAlign="center">
        <AssistantMark size={30} />
        <Text tag="p" fontSize={13} fontWeight={600} color={tokens['color.muted']} margin={0} display="block">{t("ai.assistantNoTicketTitle")}</Text>
        <Text tag="p" fontSize={11} color={tokens['color.faint']} margin={0} lineHeight={16.5} display="block">{t("ai.assistantNoTicketBody")}</Text>
      </Text>
    );
  }

  const ticketLabel = selectedTicket ? formatId(selectedTicket.ticket_number) : "";
  const senderName = selectedTicket ? selectedTicket.from_name ?? selectedTicket.from_email ?? t("ai.assistantUnknownSender") : "";
  const readOnly = selectedTicket ? isTicketReadOnly(selectedTicket.status) : false;
  const empty = turns.length === 0 && !busy && !failed;
  const questions = accountMode ? ACCOUNT_QUESTIONS : TICKET_QUESTIONS;
  const stepsLabels = { thinking: t("ai.assistantThinking"), writing: t("ai.assistantWriting"), done: "" };

  return (
    <Box display="flex" flexDirection="column" height="100%" minHeight={0}>
      {selectedTicket && (
        <AssistantHeader
          contextLabel={t("ai.assistantContextLabel")}
          summary={ticketLabel}
          historyLabel={t("ai.assistantHistory")}
          history={
            <ConversationList
              trigger={
                <IconButton label={t("ai.assistantHistory")} title={t("ai.assistantHistory")}>
                  <Icon name="conversations" size={15} />
                </IconButton>
              }
              title={t("ai.assistantHistory")}
              emptyText={t("ai.assistantHistoryEmpty")}
              items={past.map((entry) => {
                const first = entry.turns.find((turn) => turn.role === "u");
                return {
                  id: entry.id,
                  question: first?.role === "u" ? first.text : "",
                  meta: t("ai.assistantHistoryMeta", { when: new Intl.DateTimeFormat(i18n.language, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(entry.at) }),
                };
              })}
              onSelect={(id) => { stop(); useAssistantChats.getState().restore(chatKey, id); }}
            />
          }
          newLabel={t("ai.assistantNewConversation")}
          onNew={() => { stop(); useAssistantChats.getState().clear(chatKey); }}
        />
      )}
      <Box ref={scrollRef} role="log" aria-live="polite" aria-label={t("ai.assistantConversation")} flexGrow={1} flexShrink={1} flexBasis="0%" scroll paddingTop={empty ? 0 : 16} paddingHorizontal={empty ? 0 : 16} paddingBottom={empty ? 0 : 14} minHeight={0}>
        {empty ? (
          <AssistantEmpty name={t("ai.assistantName")} tagline={accountMode ? t("ai.assistantAccountTagline") : t("ai.assistantTagline")} intro={accountMode ? t("ai.assistantAccountIntro") : t("ai.assistantIntro", { ticket: ticketLabel, name: senderName })}>
            <PromptStarters
              title={t("ai.assistantSuggestions")}
              items={questions.map((entry) => ({ id: entry.id, icon: entry.icon, text: t(entry.question) }))}
              onPick={(id) => {
                const picked = questions.find((entry) => entry.id === id);
                if (picked) ask(t(picked.question));
                requestFocus();
              }}
            />
          </AssistantEmpty>
        ) : (
          <>
            {turns.map((turn, index) => turn.role === "u"
              ? <UserTurn key={`${chatKey}:${turn.id}`}>{turn.text}</UserTurn>
              : !(busy && replacing === turn.id) && (
                <AnswerTurn
                  key={`${chatKey}:${turn.id}`}
                  answer={turn.answer}
                  readOnly={readOnly}
                  onInsert={() => { if (turn.answer.draft) setSuggestedReply(turn.answer.draft.body); }}
                  onUndoInsert={undoSuggestedReply}
                  onRegenerate={!busy && !failed && index === turns.length - 1 ? regenerate : undefined}
                />
              ))}
            {busy && (
              <AssistantTurn
                steps={[{ id: "waiting", label: accountMode ? t("ai.assistantAccountWaiting") : t("ai.assistantWaiting"), status: "active" }]}
                phase="thinking"
                stepsLabels={stepsLabels}
              />
            )}
            {!busy && failed && (
              <AssistantTurn
                steps={[]}
                phase="done"
                stepsLabels={stepsLabels}
                error={{ message: t("ai.assistantRequestFailed"), retryLabel: t("ai.assistantRetry"), onRetry: retry }}
              />
            )}
          </>
        )}
      </Box>
      <AskBoxFoot>
        <AskBox
          value={draft}
          onChange={(value) => useAssistantChats.getState().setDraft(chatKey, value)}
          onSend={() => { const text = draft.trim(); if (!text || busy) return; useAssistantChats.getState().setDraft(chatKey, ""); ask(text); }}
          onStop={stop}
          autoFocus={focusPending}
          onFocused={clearFocus}
          answering={busy}
          commands={selectedTicket ? {
            items: [
              ...TICKET_QUESTIONS.map((entry) => ({ id: entry.id, icon: entry.icon, command: `/${t(entry.command)}`, description: t(entry.help) })),
              // Only when there is a similar ticket to group with.
              ...(canGroup ? [{ id: "group", icon: "link" as const, command: `/${t("ai.assistantCommandGroup")}`, description: t("ai.assistantCommandGroupHelp") }] : []),
            ],
            onChoose: (id) => {
              if (id === "group") return useTriageStore.getState().requestTicketMenu("group");
              const picked = TICKET_QUESTIONS.find((entry) => entry.id === id);
              if (picked) ask(t(picked.question));
              requestFocus();
            },
            labels: {
              list: t("ai.assistantCommands"),
              title: t("ai.assistantCommandsTitle"),
              navigate: t("ai.assistantCommandsNavigate"),
              choose: t("ai.assistantCommandsChoose"),
              close: t("ai.assistantCommandsClose"),
              noMatch: (command) => t("ai.assistantCommandsNoMatch", { command }),
              noMatchHint: t("ai.assistantCommandsNoMatchHint"),
            },
          } : undefined}
          labels={{
            placeholder: accountMode ? t("ai.assistantAccountPlaceholder") : t("ai.assistantComposerPlaceholder", { ticket: ticketLabel }),
            answeringPlaceholder: t("ai.assistantAnswering"),
            textarea: t("ai.assistantQuestionLabel"),
            resize: t("ai.assistantResize"),
            send: t("ai.assistantSend"),
            stop: t("ai.assistantStop"),
            retry: t("ai.assistantRetry"),
            error: t("ai.assistantRequestFailed"),
            add: t("ai.assistantAdd"),
            addMenu: t("ai.assistantAddMenu"),
            mention: t("ai.assistantMention"),
            commands: t("ai.assistantCommandsTitle"),
            attach: t("ai.assistantAttach"),
          }}
        />
      </AskBoxFoot>
    </Box>
  );
}
