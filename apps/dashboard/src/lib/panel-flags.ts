import { isFlagEnabled, isFlagOnUnlessFalse } from "@/lib/feature-flags";

// ---------------------------------------------------------------------------
// Surfaces of the dashboard. The main panels are ON unless their variable is
// exactly "false", so a deployment without variables shows the whole app. The
// smaller surfaces are OFF unless theirs is exactly "true". Hiding is UI-only;
// the backend stays live.
//
// Lives here, not in feature-flags.ts, which stays generic by project rule.
// ---------------------------------------------------------------------------

/** Emergency switch: every section and command goes off, whatever its own flag says. Only signing out is left. */
export const MAINTENANCE_MODE_ENABLED = isFlagEnabled(
  import.meta.env.VITE_FF_ENABLE_MAINTENANCE_MODE
);

/** Off under maintenance mode or its own emergency switch: no shortcuts, no command menu, no key hints. */
export const KEYBOARD_COMMANDS_ENABLED =
  !MAINTENANCE_MODE_ENABLED && !isFlagEnabled(import.meta.env.VITE_FF_DISABLE_KEYBOARD_COMMANDS);

const panel = (value: string | undefined) => !MAINTENANCE_MODE_ENABLED && isFlagOnUnlessFalse(value);
const section = (value: string | undefined) => !MAINTENANCE_MODE_ENABLED && isFlagEnabled(value);

/** The sidebar: navigation between views, search and the account menu. Off, it keeps only the way out. */
export const SIDEBAR_ENABLED = panel(
  import.meta.env.VITE_FF_ENABLE_SIDEBAR
);

/** The ticket detail in the center: the thread, the ticket bar and the reply bar. */
export const TICKET_DETAIL_ENABLED = panel(
  import.meta.env.VITE_FF_ENABLE_TICKET_DETAIL
);

/** The Work Queue panel on the left: the list of tickets to work through. */
export const WORK_QUEUE_ENABLED = panel(
  import.meta.env.VITE_FF_ENABLE_WORK_QUEUE
);

/** The Superpowers panel on the right of the triage views, with all its tabs. */
export const SUPERPOWERS_ENABLED = panel(
  import.meta.env.VITE_FF_ENABLE_SUPERPOWERS
);

/** None of the three panels of Triage is on: the queue views have nothing to draw. */
export const TRIAGE_PANELS_OFF = !WORK_QUEUE_ENABLED && !TICKET_DETAIL_ENABLED && !SUPERPOWERS_ENABLED;

/** The assistant chat without a selected ticket. Also requires the assistant tab flag and the server-side flag. */
export const ASSISTANT_OPEN_CHAT_ENABLED = section(
  import.meta.env.VITE_FF_ENABLE_ASSISTANT_OPEN_CHAT
);

/** The Notes tab of the Superpowers panel. Also requires the internal-notes flag. */
export const NOTES_TAB_ENABLED = section(
  import.meta.env.VITE_FF_ENABLE_NOTES_TAB
);

/** The summary of the open ticket. Each new one is a model call; also requires the server-side assistant flag. */
export const TICKET_SUMMARY_ENABLED = section(
  import.meta.env.VITE_FF_ENABLE_TICKET_SUMMARY
);

/** The drawer listing earlier tickets related to the selected one. */
export const RELATED_HISTORY_DRAWER_ENABLED = section(
  import.meta.env.VITE_FF_ENABLE_RELATED_HISTORY_DRAWER
);

/** The slide-out with a contact's detail in the client directory. */
export const CONTACT_DETAIL_DRAWER_ENABLED = section(
  import.meta.env.VITE_FF_ENABLE_CONTACT_DETAIL_DRAWER
);
