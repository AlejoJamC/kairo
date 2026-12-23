import { afterEach, describe, expect, it, mock } from "bun:test";

// These modules validate the environment at import time, which `bun test` does not load.
process.env.SUPABASE_URL ??= "http://127.0.0.1:54321";
process.env.SUPABASE_SERVICE_ROLE_KEY ??= "acme-test-key";

mock.module("../../lib/supabase.js", () => ({ supabase: {} }));
mock.module("../../lib/decision-workflow.js", () => ({ processDecisionWork: () => {}, recordWorkflowFailure: () => {} }));
mock.module("../../lib/decision-work-queue.js", () => ({ MAX_DECISION_ATTEMPTS: 3, processClaim: () => {} }));
mock.module("../../lib/inngest.js", () => ({
  inngest: {
    send: () => Promise.resolve(),
    createFunction: (opts: unknown, handler: unknown) => ({ opts, handler }),
  },
}));

const KEY = "FEATURE_FLAG_ENABLE_PERIODIC_EXECUTIONS";

afterEach(() => {
  delete process.env[KEY];
});

// The schedule is read at module load, so each case imports a fresh copy.
const cases = [
  { name: "decisionWorkflows", path: "./decision-workflows.ts", event: "decisions/work.requested", cron: "* * * * *" },
  { name: "classificationRetrySweep", path: "./classification-retry-sweep.ts", event: "classification/retry.requested", cron: "*/30 * * * *" },
] as const;

for (const c of cases) {
  describe(`${c.name} schedule`, () => {
    it("keeps only its event trigger while periodic executions are off", async () => {
      delete process.env[KEY];
      const mod = await import(`${c.path}?t=${Date.now()}-off`);
      expect(mod[c.name].opts.triggers).toEqual([{ event: c.event }]);
    });

    it("adds the schedule when periodic executions are on", async () => {
      process.env[KEY] = "true";
      const mod = await import(`${c.path}?t=${Date.now()}-on`);
      expect(mod[c.name].opts.triggers).toEqual([{ cron: c.cron }, { event: c.event }]);
    });

    it("ignores a schedule run held from an earlier registration while off", async () => {
      delete process.env[KEY];
      const mod = await import(`${c.path}?t=${Date.now()}-stale`);
      const result = await mod[c.name].handler({ event: { name: "inngest/scheduled.timer" }, step: {}, logger: {} });
      expect(result).toEqual({ status: "periodic-disabled" });
    });
  });
}
