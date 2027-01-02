import { z } from "zod";

export const ATTACHMENTS_MAX_BYTES = 3 * 1024 * 1024;

const size = (data: string) => Math.floor((data.length * 3) / 4) - (data.endsWith("==") ? 2 : data.endsWith("=") ? 1 : 0);

export const ReplyAttachmentsSchema = z
  .array(z.object({
    // Quotes and line breaks would let a name write its own headers.
    filename: z.string().min(1).max(200).regex(/^[^"\r\n\\]+$/),
    mimeType: z.string().max(100).regex(/^[\w.+-]+\/[\w.+-]+$/),
    data: z.string().min(1).regex(/^[A-Za-z0-9+/]+={0,2}$/),
  }).strict())
  .max(5)
  .refine((files) => files.reduce((total, file) => total + size(file.data), 0) <= ATTACHMENTS_MAX_BYTES, "Attachments are too large");

export type ReplyAttachment = z.infer<typeof ReplyAttachmentsSchema>[number];

/** The files kept with a queued message until it is sent. */
export function queuedAttachments(rawPayload: unknown): ReplyAttachment[] {
  const parsed = ReplyAttachmentsSchema.safeParse((rawPayload as { attachments?: unknown } | null)?.attachments);
  return parsed.success ? parsed.data : [];
}
