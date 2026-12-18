import { describe, expect, it } from "vitest";
import {
  currentBuild,
  glowingPart,
  isFinished,
  newWorkshopRound,
  nextPlan,
  PLANS,
  tapPart,
  type WorkshopRound,
} from "../../src/app/workshopRound";
import { buildsFor } from "../../src/content/parts";
import type { BuiltResults } from "../../src/world/progress";

const rng = Math.random;
const builds = buildsFor([1]);

/** The part the yellow gap wants. */
const wanted = (r: WorkshopRound) => currentBuild(r).parts[r.filled];
/** A part on the bench the yellow gap doesn't want. */
const wrongPart = (r: WorkshopRound) => r.bench.find((p) => p !== wanted(r))!;

/** Fill every gap of the plan with the right part. */
function build(r: WorkshopRound): WorkshopRound {
  while (!r.built) r = tapPart(r, wanted(r)).round;
  return r;
}

describe("a workshop round", () => {
  it("has five different kanji to build", () => {
    const round = newWorkshopRound(builds, {}, rng);
    expect(round.plans).toHaveLength(PLANS);
    expect(new Set(round.plans.map((b) => b.kanji)).size).toBe(PLANS);
    for (const p of currentBuild(round).parts) expect(round.bench).toContain(p);
  });

  it("builds kanji not built yet first, then plain ones, then golden ones", () => {
    const results: Record<string, "built" | "golden"> = Object.fromEntries(builds.map((b, i) => [b.kanji, i < 3 ? "built" : "golden"]));
    const fresh = builds.slice(-2).map((b) => b.kanji);
    for (const k of fresh) delete results[k];
    const round = newWorkshopRound(builds, results as BuiltResults, rng);
    const asked = round.plans.map((b) => b.kanji);
    expect(asked.slice(0, 2).sort()).toEqual([...fresh].sort());
    expect(asked.slice(2).sort()).toEqual(builds.slice(0, 3).map((b) => b.kanji).sort());
  });

  it("fills the gaps in writing order, one right part at a time", () => {
    let round = newWorkshopRound([builds.find((b) => b.kanji === "森")!], {}, rng);
    expect(round.filled).toBe(0);
    const tapped = tapPart(round, "木");
    expect(tapped.result).toBe("fit");
    round = tapped.round;
    expect(round.filled).toBe(1);
    round = tapPart(round, "木").round;
    const last = tapPart(round, "木");
    expect(last.result).toBe("built");
    expect(last.round.built).toBe(true);
    expect(last.round.results).toEqual(["golden"]);
  });

  it("leaves a wrong part on the bench, and makes the right one glow after two", () => {
    let round = newWorkshopRound(builds, {}, rng);
    const tapped = tapPart(round, wrongPart(round));
    expect(tapped.result).toBe("wrong");
    expect(tapped.round.filled).toBe(0);
    expect(glowingPart(tapped.round)).toBeNull();
    round = tapPart(tapped.round, wrongPart(tapped.round)).round;
    expect(glowingPart(round)).toBe(wanted(round));
    round = tapPart(round, wanted(round)).round;
    // The next gap starts with no glow.
    if (!round.built) expect(glowingPart(round)).toBeNull();
    expect(build(round).results).toEqual(["built"]);
  });

  it("ignores parts once the kanji is built, and moves on to the next plan", () => {
    let round = build(newWorkshopRound(builds, {}, rng));
    expect(tapPart(round, round.bench[0])).toEqual({ round, result: "ignored" });
    const next = nextPlan(round, rng);
    expect(currentBuild(next)).toBe(round.plans[1]);
    expect(next.filled).toBe(0);
    expect(next.built).toBe(false);
    for (const p of currentBuild(next).parts) expect(next.bench).toContain(p);
  });

  it("finishes after the last plan", () => {
    let round = newWorkshopRound(builds, {}, rng);
    for (let i = 0; i < PLANS; i++) {
      expect(isFinished(round)).toBe(false);
      round = build(round);
      if (i < PLANS - 1) round = nextPlan(round, rng);
    }
    expect(isFinished(round)).toBe(true);
    expect(nextPlan(round, rng)).toBe(round);
  });
});
