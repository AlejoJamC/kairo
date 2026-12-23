// Commands that reach UI owned by another component: the native menu, the
// shortcuts and the command palette open the palette, toggle the sidebar and
// the ticket list through here. The account presence lives here too, because
// the system notifications respect it.

import { create } from "zustand";
import { getPlatform } from "@kairo/client-core/config";
import type { AccountPresence, AccountTheme } from "@kairo/ui";
import { WORK_QUEUE_ENABLED } from "@/lib/panel-flags";

export type PriorityFilterValue = "all" | "P1" | "P2" | "P3";

export type PaletteScope = "all" | "commands";

const TICKET_LIST_KEY = "ticket-list-hidden";
const SUPERPOWERS_KEY = "superpowers-hidden";

/** With the Work Queue flag off the list is always hidden. */
function readTicketListHidden(): boolean {
  if (!WORK_QUEUE_ENABLED) return true;
  try {
    return getPlatform().storage.getItem(TICKET_LIST_KEY) === "true";
  } catch {
    return false;
  }
}

function readSuperpowersHidden(): boolean {
  try {
    return getPlatform().storage.getItem(SUPERPOWERS_KEY) === "true";
  } catch {
    return false;
  }
}

interface AppCommands {
  /** Counts up on every request; the owner opens its UI when the number changes. */
  paletteRequests: number;
  /** Scope the palette opens in: ⌘K opens All, ? opens Commands. */
  paletteScope: PaletteScope;
  sidebarToggleRequests: number;
  /** The ticket list of the queue views is hidden whole (⌘⇧F). */
  ticketListHidden: boolean;
  /** The Superpowers panel on the right is hidden whole (⌘⇧J). */
  superpowersHidden: boolean;
  /** The reply composer has no text: Send and Send and resolve do not apply. */
  composerEmpty: boolean;
  setComposerEmpty: (empty: boolean) => void;
  /** Cmd+J: the Assistant tab opens and its input takes the focus. */
  assistantFocusPending: boolean;
  requestAssistantFocus: () => void;
  clearAssistantFocus: () => void;
  /** Priority filter of the Triage list asked for by the keys P then 0-3. */
  priorityFilterRequest: { value: PriorityFilterValue; nonce: number } | null;
  requestPriorityFilter: (value: PriorityFilterValue) => void;
  /** The open ticket has a similar ticket that is not grouped yet (and the list is shown). */
  similarGroupAvailable: boolean;
  setSimilarGroupAvailable: (available: boolean) => void;
  /** Tab of the context panel that is open (for the native menu check). */
  /** An article a source preview asks to open in Knowledge. */
  articleRequest: string | null;
  requestArticle: (articleId: string) => void;
  clearArticleRequest: () => void;
  contextTab: string | null;
  setContextTab: (tab: string | null) => void;
  presence: AccountPresence;
  theme: AccountTheme;
  /** Reads what this device remembers; the platform is not ready when the store is created. */
  restorePreferences: () => void;
  setTheme: (theme: AccountTheme) => void;
  requestPalette: (scope?: PaletteScope) => void;
  requestSidebarToggle: () => void;
  setTicketListHidden: (hidden: boolean) => void;
  setSuperpowersHidden: (hidden: boolean) => void;
  /** Pane open as a drawer or a sheet where it has no column of its own. */
  drawer: "queue" | "context" | null;
  setDrawer: (drawer: "queue" | "context" | null) => void;
  setPresence: (presence: AccountPresence) => void;
}

const THEME_KEY = "kairo-theme";

function readTheme(): AccountTheme {
  try {
    return getPlatform().storage.getItem(THEME_KEY) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

export const useAppCommands = create<AppCommands>((set) => ({
  articleRequest: null,
  requestArticle: (articleId) => set({ articleRequest: articleId }),
  clearArticleRequest: () => set({ articleRequest: null }),
  paletteRequests: 0,
  paletteScope: "all",
  sidebarToggleRequests: 0,
  ticketListHidden: !WORK_QUEUE_ENABLED,
  superpowersHidden: false,
  composerEmpty: true,
  setComposerEmpty: (composerEmpty) => set({ composerEmpty }),
  assistantFocusPending: false,
  requestAssistantFocus: () => set({ assistantFocusPending: true }),
  clearAssistantFocus: () => set({ assistantFocusPending: false }),
  priorityFilterRequest: null,
  requestPriorityFilter: (value) => set((state) => ({ priorityFilterRequest: { value, nonce: (state.priorityFilterRequest?.nonce ?? 0) + 1 } })),
  similarGroupAvailable: false,
  setSimilarGroupAvailable: (similarGroupAvailable) => set({ similarGroupAvailable }),
  contextTab: null,
  setContextTab: (contextTab) => set({ contextTab }),
  presence: "online",
  theme: "light",
  restorePreferences: () => set({ theme: readTheme(), ticketListHidden: readTicketListHidden(), superpowersHidden: readSuperpowersHidden() }),
  setTheme: (theme) => {
    try {
      getPlatform().storage.setItem(THEME_KEY, theme);
    } catch {
      // The choice still applies for this session.
    }
    set({ theme });
  },
  requestPalette: (scope = "all") => set((state) => ({ paletteRequests: state.paletteRequests + 1, paletteScope: scope })),
  requestSidebarToggle: () => set((state) => ({ sidebarToggleRequests: state.sidebarToggleRequests + 1 })),
  setTicketListHidden: (hidden) => {
    if (!WORK_QUEUE_ENABLED) return;
    try {
      getPlatform().storage.setItem(TICKET_LIST_KEY, String(hidden));
    } catch {
      // The choice still applies for this session.
    }
    set({ ticketListHidden: hidden });
  },
  setSuperpowersHidden: (hidden) => {
    try {
      getPlatform().storage.setItem(SUPERPOWERS_KEY, String(hidden));
    } catch {
      // The choice still applies for this session.
    }
    set({ superpowersHidden: hidden });
  },
  drawer: null,
  setDrawer: (drawer) => set({ drawer }),
  setPresence: (presence) => set({ presence }),
}));
