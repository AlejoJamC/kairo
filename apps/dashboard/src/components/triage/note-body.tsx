import { useTranslation } from "react-i18next";
import { parseNoteBody } from "@kairo/client-core/note-mentions";
import type { NoteMention } from "@kairo/client-core/hooks/use-ticket-thread";
import { type TextProps, NoteText } from "@kairo/ui";

// ---------------------------------------------------------------------------
// KAI-232 — renders an internal-note body with `@[user:<uuid>]` tokens drawn
// as mention chips. Shared by the center thread (ticket-detail) and the
// right-panel Notes tab so both read a note identically.
//
// A mention of the current viewer renders SOLID accent; mentions of others
// render as a calm soft chip (design spec B4). Which is which comes from the
// API's `is_me`, so this component needs no identity of its own.
// ---------------------------------------------------------------------------

type NoteBodyProps = {
  body: string | null;
  mentions?: NoteMention[];
} & Omit<TextProps, "children">; // the surrounding card owns color and sizing

export function NoteBody({ body, mentions = [], ...textProps }: NoteBodyProps) {
  const { t } = useTranslation("dashboard");
  const segments = parseNoteBody(body, mentions);

  if (segments.length === 0) return null;

  const isMeById = new Map(mentions.map((m) => [m.user_id.toLowerCase(), m.is_me === true]));

  return (
    <NoteText
      {...textProps}
      parts={segments.map((segment) =>
        segment.type === "text"
          ? { text: segment.value }
          : { mention: `@${segment.name ?? t("notes.unknownMember", "member")}`, title: segment.name ?? undefined, isMe: isMeById.get(segment.userId) === true },
      )}
    />
  );
}
