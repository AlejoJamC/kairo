import { beforeEach, describe, expect, it, vi } from "vitest";

async function freshI18n() {
  vi.resetModules();
  return (await import("./config")).default;
}

describe("dashboard language", () => {
  beforeEach(() => {
    localStorage.clear();
    for (const name of ["kairo-language", "kairo-locale"]) document.cookie = `${name}=; Max-Age=0; Path=/`;
    document.documentElement.lang = "";
    vi.spyOn(navigator, "language", "get").mockReturnValue("en-US");
    vi.spyOn(navigator, "languages", "get").mockReturnValue(["en-US"]);
  });

  it("is Spanish whatever the browser asks for", async () => {
    const i18n = await freshI18n();
    expect(i18n.language).toBe("es");
    expect(document.documentElement.lang).toBe("es");
  });

  it("ignores the language that was saved without the person choosing it", async () => {
    document.cookie = "kairo-locale=en; Path=/";
    localStorage.setItem("kairo-lang", "en");
    expect((await freshI18n()).language).toBe("es");
  });

  it("keeps the English the person chose", async () => {
    document.cookie = "kairo-language=en; Path=/";
    const i18n = await freshI18n();
    expect(i18n.language).toBe("en");
    expect(document.documentElement.lang).toBe("en");
  });
});
