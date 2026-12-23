// The command palette (⌘K, ? for the list of commands). The shortcuts, the
// native menu, the sidebar and the phone navigation ask for it through the app
// commands, so it lives outside all of them.

import { useEffect, useState } from "react";
import { CommandPaletteHost } from "@/components/command-palette-host";
import { useAppCommands, type PaletteScope } from "@/lib/app-commands";
import type { AppView } from "@/types";

export function PaletteLayer({ view, onViewChange }: { view: AppView; onViewChange: (view: AppView) => void }) {
  const [open, setOpen] = useState(false);
  const [scope, setScope] = useState<PaletteScope>("all");

  useEffect(
    () =>
      useAppCommands.subscribe((state, previous) => {
        if (state.paletteRequests === previous.paletteRequests) return;
        setScope(state.paletteScope);
        setOpen(true);
      }),
    [],
  );

  return (
    <CommandPaletteHost open={open} scope={scope} onScopeChange={setScope} onClose={() => setOpen(false)} view={view} onViewChange={onViewChange} />
  );
}
