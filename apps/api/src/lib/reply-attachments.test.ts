import { describe, expect, it } from "bun:test";
import { ATTACHMENTS_MAX_BYTES, queuedAttachments, ReplyAttachmentsSchema } from "./reply-attachments.js";

const file = { filename: "invoice.pdf", mimeType: "application/pdf", data: "aGVsbG8=" };

describe("reply attachments", () => {
  it("accepts a file and reads it back from the queued message", () => {
    expect(ReplyAttachmentsSchema.safeParse([file]).success).toBe(true);
    expect(queuedAttachments({ attachments: [file] })).toEqual([file]);
    expect(queuedAttachments({})).toEqual([]);
  });

  it("refuses more than the limit", () => {
    const data = "A".repeat(Math.ceil((ATTACHMENTS_MAX_BYTES + 3) / 3) * 4);
    expect(ReplyAttachmentsSchema.safeParse([{ ...file, data }]).success).toBe(false);
  });

  it("refuses a name that writes headers", () => {
    expect(ReplyAttachmentsSchema.safeParse([{ ...file, filename: "a\r\nBcc: client@outside.com" }]).success).toBe(false);
  });
});
