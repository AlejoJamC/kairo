import { useEffect } from "react";
import { getPlatform } from "@kairo/client-core/config";
import { subscribeNotifications } from "@/lib/notification-feed";

/** Puts the bell's unread count in the browser tab title. */
export function TabTitleCount() {
  useEffect(() => {
    const unsubscribe = subscribeNotifications((rows) => {
      getPlatform().tabTitle?.setCount(rows.filter((row) => !row.read_at).length);
    });
    return () => {
      unsubscribe();
      getPlatform().tabTitle?.setCount(0);
    };
  }, []);
  return null;
}
