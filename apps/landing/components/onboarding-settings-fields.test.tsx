import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { UiProvider } from "@kairo/ui";
import { OnboardingSettingsFields } from "./onboarding-settings-fields";
import { EMPTY_SETTINGS } from "@/lib/onboarding-settings";
import { INDUSTRIES, INDUSTRY_NAMES } from "@kairo/types/industry";
import { es } from "@/lib/i18n/locales/es";

// Without a provider the page renders in the default language, Spanish.
const s = es.wizard.setup;

const html = (industry: "legal" | null) =>
  renderToStaticMarkup(
    <UiProvider>
      <OnboardingSettingsFields settings={{ ...EMPTY_SETTINGS, industry }} onChange={() => {}} />
    </UiProvider>,
  );

describe("OnboardingSettingsFields", () => {
  it("lists the five industries and Other, with nothing selected by default", () => {
    const markup = html(null);
    for (const name of [...INDUSTRIES.map((id) => INDUSTRY_NAMES[id].es), s.industryOther]) expect(markup).toContain(name);
    expect(markup).toContain(`<option value="" selected="">${s.industryPlaceholder}</option>`);
    expect(markup.match(/selected=/g)).toHaveLength(1);
  });

  it("offers the optional business context", () => {
    expect(html(null)).toContain(s.contextLabel);
  });
});
