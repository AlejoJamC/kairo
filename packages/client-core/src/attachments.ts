import type { ReplyAttachment } from "./endpoints";

/** What a reply can carry in all: the request has to fit what the server accepts. */
export const ATTACHMENTS_MAX_BYTES = 3 * 1024 * 1024;
export const ATTACHMENTS_MAX_FILES = 5;

export async function toReplyAttachment(file: File): Promise<ReplyAttachment> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let binary = "";
  for (let from = 0; from < bytes.length; from += 0x8000) binary += String.fromCharCode(...bytes.subarray(from, from + 0x8000));
  return { filename: file.name, mimeType: file.type || "application/octet-stream", data: btoa(binary) };
}

export function fileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return bytes < 1024 * 1024 ? `${Math.round(bytes / 1024)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
