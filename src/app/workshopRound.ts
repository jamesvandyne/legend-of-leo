// A round at the Kanji Workshop: five kanji, each built by putting the
// right part into each gap of its plan, in writing order.

import { makeBench, type Build } from "../content/parts";
import { shuffle, type Rng } from "../rng";
import type { BuiltResult, BuiltResults } from "../world/progress";

/** How many kanji a round builds. */
export const PLANS = 5;
/** After this many wrong parts for one gap, the right part glows. */
export const GLOW_AFTER = 2;

export interface WorkshopRound {
  readonly plans: readonly Build[];
  /** Which plan is up, from 0. */
  readonly at: number;
  readonly bench: readonly string[];
  /** How many gaps are filled: the next one is the yellow one. */
  readonly filled: number;
  /** Wrong parts tried for the yellow gap. */
  readonly misses: number;
  /** Whether no wrong part was tried on this plan. */
  readonly perfect: boolean;
  /** Whether this plan's kanji is built. */
  readonly built: boolean;
  /** How each plan built so far went: golden with no wrong part. */
  readonly results: readonly BuiltResult[];
}

/** What tapping a part did. */
export type TapResult = "fit" | "built" | "wrong" | "ignored";

/** A round from these kanji: those not built yet first, then plain ones,
 *  then golden ones, in random order within each, none twice. */
export function newWorkshopRound(builds: readonly Build[], results: BuiltResults, rng: Rng): WorkshopRound {
  const group = (r: BuiltResult | undefined) => shuffle(builds.filter((b) => results[b.kanji] === r), rng);
  const plans = [...group(undefined), ...group("built"), ...group("golden")].slice(0, PLANS);
  return { plans, at: 0, bench: makeBench(plans[0], rng), filled: 0, misses: 0, perfect: true, built: false, results: [] };
}

export const currentBuild = (round: WorkshopRound): Build => round.plans[round.at];

/** The round after a part from the bench is tapped. Parts stay on the bench,
 *  so one can go in more than once. */
export function tapPart(round: WorkshopRound, part: string): { round: WorkshopRound; result: TapResult } {
  if (round.built || !round.bench.includes(part)) return { round, result: "ignored" };
  const plan = currentBuild(round);
  if (part !== plan.parts[round.filled])
    return { round: { ...round, misses: round.misses + 1, perfect: false }, result: "wrong" };
  const filled = round.filled + 1;
  if (filled < plan.parts.length) return { round: { ...round, filled, misses: 0 }, result: "fit" };
  const results = [...round.results, round.perfect ? ("golden" as const) : ("built" as const)];
  return { round: { ...round, filled, misses: 0, built: true, results }, result: "built" };
}

/** The part that glows to help: the right one, after GLOW_AFTER wrong ones for this gap. */
export function glowingPart(round: WorkshopRound): string | null {
  return !round.built && round.misses >= GLOW_AFTER ? currentBuild(round).parts[round.filled] : null;
}

export const isFinished = (round: WorkshopRound): boolean => round.built && round.at === round.plans.length - 1;

/** The round at its next plan, or unchanged if this kanji isn't built yet or was the last. */
export function nextPlan(round: WorkshopRound, rng: Rng): WorkshopRound {
  if (!round.built || isFinished(round)) return round;
  const at = round.at + 1;
  return { ...round, at, bench: makeBench(round.plans[at], rng), filled: 0, misses: 0, perfect: true, built: false };
}
