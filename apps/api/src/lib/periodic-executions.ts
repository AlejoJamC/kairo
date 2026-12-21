import { getFlag } from "@kairo/feature-flags";

// Inngest names the event of a run started by a schedule.
const SCHEDULED_EVENT = "inngest/scheduled.timer";

/** True only when the environment explicitly turned periodic executions on. */
export function periodicExecutionsEnabled(): boolean {
  return getFlag("enable_periodic_executions");
}

/** The schedule trigger for a function, or nothing while periodic executions are off. */
export function periodicTriggers(cron: string): { cron: string }[] {
  return periodicExecutionsEnabled() ? [{ cron }] : [];
}

/** Functions that only run on a schedule: registered only while periodic executions are on. */
export function periodicFunctions<T>(functions: T[]): T[] {
  return periodicExecutionsEnabled() ? functions : [];
}

/**
 * A run started by a schedule that Inngest still holds from an earlier
 * registration. It must do nothing until periodic executions are turned on.
 */
export function isDisabledScheduledRun(event: { name: string }): boolean {
  return event.name === SCHEDULED_EVENT && !periodicExecutionsEnabled();
}
