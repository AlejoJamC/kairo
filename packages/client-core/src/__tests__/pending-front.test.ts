// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { useTriageStore } from "../stores/triage-store";
import { createWebPlatform } from "../web";

afterEach(() => {
  useTriageStore.setState({ tickets: [] });
  document.title = "";
});

describe("splitting a grouped ticket", () => {
  it("takes only that ticket out of its group", () => {
    useTriageStore.setState({ tickets: [{ id: "a", group_id: "g" }, { id: "b", group_id: "g" }] as never });
    useTriageStore.getState().clearTicketGroup("a");
    expect(useTriageStore.getState().tickets.map((ticket) => ticket.group_id)).toEqual([null, "g"]);
  });
});

describe("the tab title count", () => {
  it("prefixes the count once, caps it and removes it at zero", () => {
    document.title = "Kairo";
    const title = createWebPlatform().tabTitle!;
    title.setCount(3);
    title.setCount(4);
    expect(document.title).toBe("(4) Kairo");
    title.setCount(120);
    expect(document.title).toBe("(99+) Kairo");
    title.setCount(0);
    expect(document.title).toBe("Kairo");
  });
});
