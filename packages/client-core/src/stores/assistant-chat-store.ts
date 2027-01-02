import { create } from "zustand";
import { getPlatform } from "../config";
import type { StoragePort } from "../platform";

// One conversation per ticket (and one for the account), kept in memory while the app runs and in
// the platform storage for a few days, so switching ticket or view never loses a chat.

export type DraftTone = "friendly" | "brief" | "formal";

export interface AssistantAnswer {
  steps: { label: string; detail: string }[];
  /** The model that wrote the answer. */
  model?: string;
  prose: ({ type: "p"; text: string } | { type: "bullets"; items: string[] })[];
  draft?: { subject: string; body: string; tone?: DraftTone };
  /** The action recommended with a ticket summary. */
  nextStep?: string;
  citations?: { kind: "kb" | "ticket"; id: string; title: string; meta: string; ref?: string; excerpt?: string }[];
}
export type AssistantTurn =
  | { id: number; role: "u"; text: string }
  | { id: number; role: "a"; answer: AssistantAnswer };

/** A conversation expires this long after its last message; every message renews it. */
export const CHAT_TTL_MS = 7 * 24 * 60 * 60 * 1000;
/** Only the latest turns are kept, so a long conversation cannot grow the storage without bound. */
export const CHAT_MAX_TURNS = 40;
/** Only the most recently used conversations are kept. */
export const CHAT_MAX_CHATS = 30;

/** Earlier conversations kept for each ticket. */
export const CHAT_MAX_PAST = 5;

const ITEM_PREFIX = "assistant-chat:";
const INDEX_KEY = "assistant-chat-index";

type Index = Record<string, number>;

function isTurn(value: unknown): value is AssistantTurn {
  if (typeof value !== "object" || value === null) return false;
  const turn = value as Record<string, unknown>;
  if (typeof turn["id"] !== "number") return false;
  if (turn["role"] === "u") return typeof turn["text"] === "string";
  const answer = turn["answer"] as Record<string, unknown> | undefined;
  return turn["role"] === "a" && typeof answer === "object" && answer !== null
    && Array.isArray(answer["steps"]) && Array.isArray(answer["prose"]);
}

function readIndex(storage: StoragePort): Index {
  try {
    const parsed: unknown = JSON.parse(storage.getItem(INDEX_KEY) ?? "{}");
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return {};
    return Object.fromEntries(Object.entries(parsed).filter((entry): entry is [string, number] => typeof entry[1] === "number"));
  } catch { return {}; }
}

function writeIndex(storage: StoragePort, index: Index): void {
  try { storage.setItem(INDEX_KEY, JSON.stringify(index)); } catch { /* storage unavailable */ }
}

/** The stored turns of a conversation, or none when it expired, is damaged or was never saved. */
export function readChat(storage: StoragePort, key: string, now = Date.now()): AssistantTurn[] {
  try {
    const parsed: unknown = JSON.parse(storage.getItem(ITEM_PREFIX + key) ?? "null");
    const saved = parsed as { updatedAt?: unknown; turns?: unknown } | null;
    if (!saved || typeof saved.updatedAt !== "number" || !Array.isArray(saved.turns)) return [];
    if (now - saved.updatedAt > CHAT_TTL_MS) { removeChat(storage, key); return []; }
    return saved.turns.every(isTurn) ? saved.turns : [];
  } catch { return []; }
}

export function removeChat(storage: StoragePort, key: string): void {
  try { storage.removeItem(ITEM_PREFIX + key); } catch { /* storage unavailable */ }
  const index = readIndex(storage);
  if (key in index) { delete index[key]; writeIndex(storage, index); }
}

/** A conversation the person started over from, kept so it can be opened again. */
export interface PastChat {
  id: string;
  /** When it was last written to. */
  at: number;
  turns: AssistantTurn[];
}

function isPast(value: unknown): value is PastChat {
  if (typeof value !== "object" || value === null) return false;
  const past = value as Record<string, unknown>;
  return typeof past["id"] === "string" && typeof past["at"] === "number"
    && Array.isArray(past["turns"]) && past["turns"].every(isTurn);
}

/** The earlier conversations of a ticket that have not expired, newest first. */
export function readPast(storage: StoragePort, key: string, now = Date.now()): PastChat[] {
  try {
    const saved = JSON.parse(storage.getItem(ITEM_PREFIX + key) ?? "null") as { past?: unknown } | null;
    if (!saved || !Array.isArray(saved.past)) return [];
    return saved.past.filter(isPast).filter((past) => now - past.at <= CHAT_TTL_MS);
  } catch { return []; }
}

/** Saves the latest turns of a conversation, renews its expiry and drops expired or surplus conversations. */
export function writeChat(storage: StoragePort, key: string, turns: AssistantTurn[], now = Date.now(), past = readPast(storage, key, now)): void {
  try { storage.setItem(ITEM_PREFIX + key, JSON.stringify({ updatedAt: now, turns: turns.slice(-CHAT_MAX_TURNS), ...(past.length ? { past } : {}) })); }
  catch { return; }
  const index = { ...readIndex(storage), [key]: now };
  const ordered = Object.entries(index).sort((a, b) => b[1] - a[1]);
  const dropped = ordered.filter(([, updatedAt], position) => now - updatedAt > CHAT_TTL_MS || position >= CHAT_MAX_CHATS).map(([name]) => name);
  for (const name of dropped) {
    try { storage.removeItem(ITEM_PREFIX + name); } catch { /* storage unavailable */ }
    delete index[name];
  }
  writeIndex(storage, index);
}

export interface AssistantChat {
  turns: AssistantTurn[];
  /** A request for this conversation is in flight. */
  busy: boolean;
  failed: boolean;
  /** What the person has typed and not yet sent. */
  draft: string;
  /** The answer the request in flight is writing again. */
  replacing: number | null;
  /** Earlier conversations of the same ticket, newest first. */
  past: PastChat[];
}
export const EMPTY_CHAT: AssistantChat = { turns: [], busy: false, failed: false, draft: "", replacing: null, past: [] };

interface AssistantChatState {
  chats: Record<string, AssistantChat>;
  /** Loads a conversation from the storage the first time it is opened. */
  open: (key: string) => void;
  addQuestion: (key: string, text: string) => void;
  addAnswer: (key: string, answer: AssistantAnswer) => void;
  replaceAnswer: (key: string, id: number, answer: AssistantAnswer) => void;
  /** Starts the conversation over; what was said moves to the earlier conversations. */
  clear: (key: string) => void;
  /** Brings an earlier conversation back; the current one takes its place among the earlier ones. */
  restore: (key: string, id: string) => void;
  setBusy: (key: string, busy: boolean, replacing?: number) => void;
  setFailed: (key: string, failed: boolean) => void;
  setDraft: (key: string, draft: string) => void;
}

function storage(): StoragePort | null {
  try { return getPlatform().storage; } catch { return null; }
}

export const useAssistantChats = create<AssistantChatState>((set, get) => {
  const update = (key: string, change: (chat: AssistantChat) => AssistantChat, persist = false) => {
    const next = change(get().chats[key] ?? EMPTY_CHAT);
    set((state) => ({ chats: { ...state.chats, [key]: next } }));
    const port = storage();
    if (persist && port) writeChat(port, key, next.turns, Date.now(), next.past);
  };
  /** The earlier conversations once the current one joins them; a conversation with no question is not kept. */
  const archived = (chat: AssistantChat): PastChat[] => {
    if (!chat.turns.some((turn) => turn.role === "u")) return chat.past;
    const at = Date.now();
    return [{ id: `${at}-${chat.past.length}`, at, turns: chat.turns }, ...chat.past].slice(0, CHAT_MAX_PAST);
  };
  const nextId = (chat: AssistantChat) => (chat.turns.at(-1)?.id ?? 0) + 1;
  return {
    chats: {},
    open: (key) => {
      if (get().chats[key]) return;
      const port = storage();
      update(key, (chat) => ({ ...chat, turns: port ? readChat(port, key) : [], past: port ? readPast(port, key) : [] }));
    },
    addQuestion: (key, text) => update(key, (chat) => ({ ...chat, failed: false,
      turns: [...chat.turns, { id: nextId(chat), role: "u", text }] }), true),
    addAnswer: (key, answer) => update(key, (chat) => ({ ...chat, turns: [...chat.turns, { id: nextId(chat), role: "a", answer }] }), true),
    replaceAnswer: (key, id, answer) => update(key, (chat) => ({ ...chat,
      turns: chat.turns.map((turn) => turn.id === id ? { id, role: "a", answer } : turn) }), true),
    clear: (key) => {
      update(key, (chat) => ({ ...EMPTY_CHAT, past: archived(chat) }), true);
    },
    restore: (key, id) => {
      update(key, (chat) => {
        const chosen = chat.past.find((past) => past.id === id);
        if (!chosen) return chat;
        const past = archived({ ...chat, past: chat.past.filter((entry) => entry.id !== id) });
        return { ...EMPTY_CHAT, turns: chosen.turns, past };
      }, true);
    },
    setBusy: (key, busy, replacing) => update(key, (chat) => ({ ...chat, busy, replacing: replacing ?? null })),
    setFailed: (key, failed) => update(key, (chat) => ({ ...chat, failed })),
    setDraft: (key, draft) => update(key, (chat) => ({ ...chat, draft })),
  };
});
