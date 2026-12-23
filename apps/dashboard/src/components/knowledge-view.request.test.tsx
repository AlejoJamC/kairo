import { screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { renderWithProviders } from "@/test/render-with-providers";

vi.mock("@kairo/client-core/endpoints", () => ({
  getKnowledgeDrafts: async () => ({ ok: true, json: async () => ({ articles: [{ id: "k-1", title: "Refunds", content: "Refunds take five days.", tags: [], is_published: true, kind: "article" }] }) }),
  getKbEvidence: vi.fn(),
  createKbArticle: vi.fn(),
  reviewKnowledge: vi.fn(),
}));
vi.mock("@kairo/client-core/auth", () => ({ useAuth: () => ({ user: { id: "u1" } }) }));
vi.mock("react-i18next", () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { language: "en" } }) }));

import { KnowledgeView } from "./knowledge-view";
import { useAppCommands } from "@/lib/app-commands";

describe("KnowledgeView opened from a source", () => {
  it("opens the article that was asked for and clears the request", async () => {
    useAppCommands.getState().requestArticle("k-1");
    renderWithProviders(<KnowledgeView />);
    expect(await screen.findByDisplayValue("Refunds take five days.")).toBeTruthy();
    await waitFor(() => expect(useAppCommands.getState().articleRequest).toBeNull());
  });
});
