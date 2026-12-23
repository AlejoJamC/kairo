// Widths at which the shell changes shape, from the layout tokens.

import { tokens } from "@kairo/tokens";
import { useMinWidth } from "@kairo/ui";

const px = (value: string | number): number => Number.parseFloat(String(value));

export function useBreakpoints() {
  const full = useMinWidth(px(tokens["layout.breakpoint-wide"]));
  const columns = useMinWidth(px(tokens["layout.breakpoint"]));
  const desk = useMinWidth(px(tokens["layout.breakpoint-mobile"]));
  return {
    /** Below 720px: one view at a time. */
    phone: !desk,
    /** The ticket list is a drawer. */
    queueDrawer: desk && !columns,
    /** Superpowers is a drawer, or a sheet on the phone. */
    contextDrawer: !full,
  };
}
