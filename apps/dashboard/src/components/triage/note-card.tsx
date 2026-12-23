import { useTranslation } from "react-i18next";
import { parseNoteBody } from "@kairo/client-core/note-mentions";
import { NoteCard as NoteCardView } from "@kairo/ui";
import { NoteBody } from "./note-body";
import type { ThreadMessage } from "@kairo/client-core/hooks/use-ticket-thread";
import { formatTime } from "@/lib/date-format";

// A single internal note in the Notes tab. The whole card is the jump target:
// pressing it scrolls the center thread to this note (cross-panel signal).

/** Characters of the note read out as part of the card's accessible name. */
const EXCERPT_LENGTH = 80;

interface NoteCardProps {
  note: ThreadMessage;
  onJump: (messageId: string) => void;
}

export function NoteCard({ note, onJump }: NoteCardProps) {
  const { t } = useTranslation("dashboard");

  const author = note.is_own_note
    ? t("notes.you", "You")
    : note.sender_display_name ?? note.sender_external_id ?? t("ticketDetail.agent", "Agent");
  const body = note.body_plain ?? note.snippet ?? null;
  const time = note.received_at ? formatTime(note.received_at) : undefined;
  const excerpt = parseNoteBody(body, note.mentions ?? [])
    .map((segment) => (segment.type === "text" ? segment.value : `@${segment.name ?? t("notes.unknownMember", "member")}`))
    .join("")
    .slice(0, EXCERPT_LENGTH);
  const hint = t("notes.jump", "See in the thread");

  return (
    <NoteCardView
      author={author}
      authorName={note.sender_display_name}
      authorEmail={note.sender_external_id}
      seed={note.author_id ?? note.sender_external_id}
      time={time}
      unread={note.mention_unread === true}
      mentionedYouLabel={t("notes.mentionedYou", "MENTIONED YOU")}
      hint={hint}
      label={t("notes.noteBy", { author, time: time ?? "", excerpt, defaultValue: "Note by {{author}}, {{time}}: {{excerpt}}. See in the thread" })}
      onPress={() => onJump(note.id)}
    >
      <NoteBody body={body} mentions={note.mentions} tag="span" fontSize="inherit" lineHeightRatio={1.55} />
    </NoteCardView>
  );
}
