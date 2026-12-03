import { describe, expect, it } from "vitest";
import { isInlineSourceId, mentions, proseBlocks } from "./assistant-prose";

describe("proseBlocks", () => {
  it("separates paragraphs and lists as they were written", () => {
    expect(proseBlocks("First line\nsame paragraph\n\nSecond\n- one\n* two\nAfter")).toEqual([
      { type: "p", text: "First line\nsame paragraph" },
      { type: "p", text: "Second" },
      { type: "bullets", items: ["one", "two"] },
      { type: "p", text: "After" },
    ]);
  });

  it("keeps a numbered list as text, so its numbers stay", () => {
    expect(proseBlocks("1. one\n2. two")).toEqual([{ type: "p", text: "1. one\n2. two" }]);
  });
});

describe("source ids in a sentence", () => {
  it("recognizes only prefixed ticket ids, as whole words", () => {
    expect(isInlineSourceId("ACM-7")).toBe(true);
    expect(isInlineSourceId("7")).toBe(false);
    expect(isInlineSourceId("KB")).toBe(false);
    expect(mentions("see ACM-7.", "ACM-7")).toBe(true);
    expect(mentions("see ACM-77", "ACM-7")).toBe(false);
  });
});
