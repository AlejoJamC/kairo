/** A block of an assistant answer: a paragraph or a list. */
export type ProseBlock = { type: "p"; text: string } | { type: "bullets"; items: string[] };

const BULLET = /^\s*[-*•]\s+/;

/** Splits the text of an answer into paragraphs and bullet lists, as the model wrote them. */
export function proseBlocks(text: string): ProseBlock[] {
  const blocks: ProseBlock[] = [];
  for (const chunk of text.split(/\n\s*\n/)) {
    let lines: string[] = [];
    let items: string[] = [];
    const closeLines = () => { if (lines.length) blocks.push({ type: "p", text: lines.join("\n") }); lines = []; };
    const closeItems = () => { if (items.length) blocks.push({ type: "bullets", items }); items = []; };
    for (const line of chunk.split("\n")) {
      if (!line.trim()) continue;
      if (BULLET.test(line)) { closeLines(); items.push(line.replace(BULLET, "")); }
      else { closeItems(); lines.push(line.trim()); }
    }
    closeLines();
    closeItems();
  }
  return blocks;
}

/** A ticket id with its prefix can be recognized inside a sentence; a bare number or "KB" cannot. */
export const isInlineSourceId = (id: string) => /^[A-Za-z]+-\d+$/.test(id);

/** Whether the text names the ticket id as a whole word. */
export const mentions = (text: string, id: string) => new RegExp(`(?<![\\w-])${id}(?![\\w-])`).test(text);
