import { afterEach, describe, expect, it } from "bun:test";
import {
  isDisabledScheduledRun,
  periodicExecutionsEnabled,
  periodicFunctions,
  periodicTriggers,
} from "./periodic-executions.js";

const KEY = "FEATURE_FLAG_ENABLE_PERIODIC_EXECUTIONS";
const scheduled = { name: "inngest/scheduled.timer" };
const requested = { name: "classification/retry.requested" };

afterEach(() => {
  delete process.env[KEY];
});

describe("periodic executions", () => {
  it("are off when the variable does not exist or is anything but true", () => {
    for (const value of [undefined, "", "false", "1", "TRUE", "yes", "invalid"]) {
      if (value === undefined) delete process.env[KEY];
      else process.env[KEY] = value;
      expect(periodicExecutionsEnabled()).toBe(false);
      expect(periodicTriggers("*/5 * * * *")).toEqual([]);
      expect(periodicFunctions(["a", "b"])).toEqual([]);
      expect(isDisabledScheduledRun(scheduled)).toBe(true);
    }
  });

  it("are on only when the variable is exactly true", () => {
    process.env[KEY] = "true";
    expect(periodicExecutionsEnabled()).toBe(true);
    expect(periodicTriggers("*/5 * * * *")).toEqual([{ cron: "*/5 * * * *" }]);
    expect(periodicFunctions(["a", "b"])).toEqual(["a", "b"]);
    expect(isDisabledScheduledRun(scheduled)).toBe(false);
  });

  it("never block a run started by an event", () => {
    delete process.env[KEY];
    expect(isDisabledScheduledRun(requested)).toBe(false);
  });
});
