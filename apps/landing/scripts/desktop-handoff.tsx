/**
 * Writes the page the desktop app leaves in the browser once it has the
 * session, rendered from the @kairo/ui hand-off components. The app embeds the
 * files, so they are regenerated with `bun apps/landing/scripts/desktop-handoff.tsx` after a change.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { HandoffShell, KairoLogo, ProgressSteps, UiProvider } from "@kairo/ui";
import { en } from "../lib/i18n/locales/en";
import { es } from "../lib/i18n/locales/es";

const ROOT = join(import.meta.dir, "..", "..", "..");
const TOKENS = join(ROOT, "packages/tokens/generated/tokens.css");

export const desktopPagePath = (locale: "en" | "es") => join(ROOT, `apps/desktop/src-tauri/src/handoff.${locale}.html`);

export function renderDesktopPage(locale: "en" | "es"): string {
  const t = locale === "es" ? es : en;
  const h = t.handoff;
  const page = renderToStaticMarkup(
    <UiProvider>
      <HandoffShell brand={<KairoLogo size={24} onAccent />} links={[]} copyright={t.login.copyright} version={t.home.footerVersion}>
        <ProgressSteps
          title={h.desktopDoneTitle}
          subtitle={h.desktopDoneSubtitle}
          doneLabel={h.ready}
          steps={[h.stepVerify, h.stepPrepare, h.stepOpenDesktop].map((label) => ({ id: label, label, status: "done" as const }))}
          cta={{ label: h.ctaDesktop, onPress: () => {} }}
        />
      </HandoffShell>
    </UiProvider>,
  );
  // The button asks again for the same address, which sends the session to the app once more.
  return `<!doctype html>
<html lang="${locale}">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="referrer" content="no-referrer">
<title>Kairo</title>
<style>
${readFileSync(TOKENS, "utf8")}body{margin:0;font-family:var(--kairo-font-family-sans)}
</style>
<body>
${page}
<script>document.querySelector("button").addEventListener("click", function () { location.reload() })</script>
</body>
</html>
`;
}

if (import.meta.main) {
  for (const locale of ["en", "es"] as const) writeFileSync(desktopPagePath(locale), renderDesktopPage(locale));
}
