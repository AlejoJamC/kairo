import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { desktopPagePath, renderDesktopPage } from "../../apps/landing/scripts/desktop-handoff";

describe("desktop hand-off page", () => {
  it.each(["en", "es"] as const)("matches the UI library (%s): run `bun apps/landing/scripts/desktop-handoff.tsx`", (locale) => {
    expect(readFileSync(desktopPagePath(locale), "utf8") === renderDesktopPage(locale)).toBe(true);
  });
});
