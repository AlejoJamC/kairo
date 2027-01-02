import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { getPlatform } from "@kairo/client-core/config";
import type { AssistantAnswer, DraftTone } from "@kairo/client-core/stores/assistant-chat-store";
import { AssistantTurn, Bold, Box, Bullet, Button, Citation, DraftCard, Icon, InlineCode, Paragraph, Text, AnswerActions } from "@kairo/ui";
import { tokens } from "@kairo/tokens";
import { isInlineSourceId, mentions, proseBlocks, type ProseBlock } from "./assistant-prose";
import { fetchTicketById } from "@kairo/client-core/queries";
import { useTriageStore } from "@kairo/client-core/stores/triage-store";
import { useAppCommands } from "@/lib/app-commands";

type Source = NonNullable<AssistantAnswer["citations"]>[number];

function SourceMark({ source }: { source: Source }) {
  const { t } = useTranslation("dashboard");
  const requestArticle = useAppCommands((state) => state.requestArticle);
  const upsertTicket = useTriageStore((state) => state.upsertTicket);
  const selectTicket = useTriageStore((state) => state.selectTicket);
  const code = source.id || source.meta;
  const ref = source.ref;

  async function openTicket(id: string) {
    try {
      const ticket = await fetchTicketById(id);
      if (ticket) upsertTicket(ticket);
    } catch {
      // The ticket may already be in the queue.
    }
    selectTicket(id);
  }

  const preview = ref ? {
    title: source.title,
    state: source.meta,
    fragment: source.excerpt,
    openLabel: source.kind === "kb" ? t("ai.sourceOpenKnowledge") : t("ai.sourceOpenTicket"),
    onOpen: () => { if (source.kind === "kb") requestArticle(ref); else void openTicket(ref); },
  } : undefined;
  return <Citation source={code} title={`${source.title} · ${source.meta}`} label={t("ai.assistantSourceLabel", { code, title: source.title })} preview={preview} />;
}

/** Bold, code and the ids of the answer's sources, set where the sentence names them. */
function inline(text: string, named: Source[]): ReactNode[] {
  const ids = named.map((source) => `(?<![\\w-])${source.id}(?![\\w-])`);
  const pattern = new RegExp(`(\\*\\*[^*]+\\*\\*|\`[^\`]+\`${ids.length ? `|${ids.join("|")}` : ""})`, "g");
  return text.split(pattern).map((part, index) => {
    const source = named.find((entry) => entry.id === part || `\`${entry.id}\`` === part);
    if (source) return <SourceMark key={index} source={source} />;
    if (/^\*\*[^*]+\*\*$/.test(part)) return <Bold key={index}>{part.slice(2, -2)}</Bold>;
    if (/^`[^`]+`$/.test(part)) return <InlineCode key={index}>{part.slice(1, -1)}</InlineCode>;
    return part;
  });
}

const plainText = (blocks: AssistantAnswer["prose"]) =>
  blocks.map((block) => block.type === "p" ? block.text : block.items.map((item) => `- ${item}`).join("\n")).join("\n\n");

/** The answer's paragraphs and lists, with each source cited where it is named, or at the end. */
export function AnswerText({ answer }: { answer: AssistantAnswer }) {
  const blocks: ProseBlock[] = answer.prose.flatMap((block) => block.type === "p" ? proseBlocks(block.text) : [block]);
  const sources = answer.citations ?? [];
  const text = plainText(answer.prose);
  const named = sources.filter((source) => isInlineSourceId(source.id) && mentions(text, source.id));
  const rest = sources.filter((source) => !named.includes(source));
  const trailing = rest.map((source, index) => <SourceMark key={index} source={source} />);
  const closesWithParagraph = blocks.at(-1)?.type === "p";
  return (
    <Box display="flex" flexDirection="column" gap={10}>
      {blocks.map((block, index) => block.type === "p" ? (
        <Paragraph key={index}>
          {inline(block.text, named)}
          {index === blocks.length - 1 && trailing.length > 0 && <> {trailing}</>}
        </Paragraph>
      ) : (
        <Box key={index} tag="ul" margin={0} padding={0} display="flex" flexDirection="column" gap={4}>
          {block.items.map((item, position) => (
            <Bullet key={position}>
              <Text fontSize={13} lineHeightRatio={1.6} color={tokens["text.secondary"]}>{inline(item, named)}</Text>
            </Bullet>
          ))}
        </Box>
      ))}
      {!closesWithParagraph && trailing.length > 0 && <Box display="flex" flexWrap="wrap" gap={4}>{trailing}</Box>}
    </Box>
  );
}

/** Copies a text and says so for a moment. */
function useCopy() {
  const [copied, setCopied] = useState(false);
  return {
    copied,
    copy: (text: string) => {
      getPlatform().clipboard.writeText(text).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1400);
      }).catch(() => {});
    },
  };
}

const TONES = ["friendly", "brief", "formal"] as const satisfies readonly DraftTone[];

function AnswerDraft({ draft, readOnly, onInsert, onUndoInsert, onRetone }: { draft: NonNullable<AssistantAnswer["draft"]>; readOnly: boolean; onInsert: () => void; onUndoInsert: () => void; onRetone?: (tone: DraftTone) => Promise<void> }) {
  const { t } = useTranslation("dashboard");
  const { copied, copy } = useCopy();
  const [inserted, setInserted] = useState(false);
  const [rewriting, setRewriting] = useState(false);
  async function change(tone: DraftTone) {
    if (!onRetone || tone === (draft.tone ?? "friendly")) return;
    setRewriting(true);
    setInserted(false);
    try { await onRetone(tone); }
    catch { /* the draft and its tone stay as they were */ }
    finally { setRewriting(false); }
  }
  return (
    <DraftCard
      writing={rewriting}
      tone={onRetone ? {
        label: t("ai.tone.label"),
        groupLabel: t("ai.tone.group"),
        value: draft.tone ?? "friendly",
        options: TONES.map((value) => ({ value, label: t(`ai.tone.${value}`) })),
        onChange: (value) => void change(value as DraftTone),
      } : undefined}
      badge={t("ai.assistantDraftBadge")}
      heading={/^re:/i.test(draft.subject) ? draft.subject : `Re: ${draft.subject}`}
      body={draft.body}
      actions={
        <>
          <Button size="sm" icon={<Icon name={copied ? "check" : "copy"} size={12} />} onPress={() => copy(draft.body)}>
            {copied ? t("ai.assistantCopied") : t("ai.assistantCopy")}
          </Button>
          <Button
            variant={inserted ? "done" : "primary"}
            size="sm"
            disabled={readOnly}
            title={readOnly ? t("ai.assistantReadOnly") : undefined}
            icon={<Icon name={inserted ? "check" : "plus"} size={12} color={tokens["text.onAccent"]} />}
            onPress={() => { setInserted(!inserted); if (inserted) onUndoInsert(); else onInsert(); }}
          >
            {inserted ? t("ai.assistantInserted") : t("ai.assistantInsert")}
          </Button>
        </>
      }
    />
  );
}

export function AnswerTurn({ answer, readOnly, onInsert, onUndoInsert, onRegenerate, onRetone }: {
  answer: AssistantAnswer;
  /** The ticket no longer takes replies. */
  readOnly: boolean;
  onInsert: () => void;
  /** Puts the reply box back as it was before the insert. */
  onUndoInsert: () => void;
  /** Writes this answer again. Only the latest answer offers it. */
  onRegenerate?: () => void;
  onRetone?: (tone: DraftTone) => Promise<void>;
}) {
  const { t } = useTranslation("dashboard");
  const { copied, copy } = useCopy();
  const sources = answer.citations?.length ?? 0;
  return (
    <AssistantTurn
      steps={answer.steps.map((step, index) => ({ id: String(index), label: step.label, detail: step.detail, status: "done" as const }))}
      phase="done"
      stepsLabels={{ thinking: t("ai.assistantThinking"), writing: t("ai.assistantWriting"), done: t("ai.assistantReasoned", { count: answer.steps.length }) }}
      draft={answer.draft && <AnswerDraft draft={answer.draft} readOnly={readOnly} onInsert={onInsert} onUndoInsert={onUndoInsert} onRetone={onRetone} />}
      footer={
        <AnswerActions
          onCopy={() => copy(plainText(answer.prose))}
          onRegenerate={onRegenerate}
          sources={sources ? t("ai.assistantSourceCount", { count: sources }) : undefined}
          labels={{
            copy: copied ? t("ai.assistantCopied") : t("ai.assistantCopyAnswer"),
            helpful: t("ai.assistantHelpful"),
            notHelpful: t("ai.assistantNotHelpful"),
            regenerate: t("ai.assistantRegenerate"),
            whatWentWrong: t("ai.assistantWhatWentWrong"),
          }}
        />
      }
    >
      <AnswerText answer={answer} />
    </AssistantTurn>
  );
}
