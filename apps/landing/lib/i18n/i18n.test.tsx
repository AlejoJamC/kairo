import { describe, expect, it } from "bun:test";
import { renderToString } from "react-dom/server";
import { LanguageProvider, useTranslation } from "./index";

function Probe() {
  return <p>{useTranslation().locale}</p>;
}

describe("site language", () => {
  it("renders Spanish on the server, which is what a shared link opens", () => {
    expect(renderToString(<LanguageProvider><Probe /></LanguageProvider>)).toBe("<p>es</p>");
  });
});
