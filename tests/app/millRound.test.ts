import { describe, expect, it } from "vitest";
import {
  allGolden,
  currentPaddle,
  isFinished,
  isGolden,
  litPaddles,
  missedPaddles,
  newMillRound,
  nextFact,
  nextWheel,
  tapSack,
  type MillRound,
} from "../../src/app/millRound";
import { fact, wheelsFor } from "../../src/content/mill";
import type { WheelResults } from "../../src/world/progress";

const wheels = wheelsFor([6]);
const x6 = wheels.find((w) => w.id === "x6")!;
const rng = Math.random;
const right = (r: MillRound) => fact(r.wheel, currentPaddle(r)).answer;
const wrong = (r: MillRound) => r.sacks.find((s) => s !== right(r))!;

/** Play a wheel to the end, first tapping a wrong sack when `miss` says so,
 *  and list the facts in the order they were asked. */
function play(miss: (n: number, time: number) => boolean, round = newMillRound(x6, rng)) {
  const asked: number[] = [];
  for (let guard = 0; guard < 50; guard++) {
    const n = currentPaddle(round);
    asked.push(n);
    if (miss(n, asked.filter((x) => x === n).length)) round = tapSack(round, wrong(round));
    round = tapSack(round, right(round));
    if (isFinished(round)) return { round, asked };
    round = nextFact(round, rng);
  }
  throw new Error("the wheel never finished");
}

const NINE = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const sorted = (ns: readonly number[]) => [...ns].sort((a, b) => a - b);

describe("a round at the mill", () => {
  it("asks each fact once when none is missed, and is golden", () => {
    const { round, asked } = play(() => false);
    expect(sorted(asked)).toEqual(NINE);
    expect(sorted(litPaddles(round))).toEqual(NINE);
    expect(missedPaddles(round)).toEqual([]);
    expect(isGolden(round)).toBe(true);
  });

  it("asks in a different order each time", () => {
    const orders = new Set(Array.from({ length: 20 }, () => play(() => false).asked.join()));
    expect(orders.size).toBeGreaterThan(1);
  });

  it("brings a missed fact back once, after all the others", () => {
    const { round, asked } = play((n, time) => n === 4 && time === 1);
    expect(asked).toHaveLength(10);
    expect(sorted(asked.slice(0, 9))).toEqual(NINE);
    expect(asked[9]).toBe(4);
    expect(missedPaddles(round)).toEqual([4]);
    expect(sorted(litPaddles(round))).toEqual(NINE);
    expect(isGolden(round)).toBe(false);
  });

  it("brings all nine back when all are missed, once each, even missed again", () => {
    for (const times of [1, 2]) {
      const { round, asked } = play((_, time) => time <= times);
      expect(asked).toHaveLength(18);
      expect(sorted(asked.slice(9))).toEqual(NINE);
      expect(isFinished(round)).toBe(true);
      expect(isGolden(round)).toBe(false);
    }
  });

  it("lights a paddle at once for a right first sack, and only the second time for a missed fact", () => {
    let r = newMillRound(x6, rng);
    const first = currentPaddle(r);
    expect(litPaddles(r)).toEqual([]);
    r = tapSack(r, right(r));
    expect(litPaddles(r)).toEqual([first]);

    r = nextFact(r, rng);
    const second = currentPaddle(r);
    r = tapSack(r, wrong(r));
    expect(r.solved).toBe(false);
    r = tapSack(r, right(r));
    expect(r.solved).toBe(true);
    expect(litPaddles(r)).toEqual([first]);
    expect(missedPaddles(r)).toEqual([second]);
  });

  it("counts several wrong sacks on one fact as one miss, and keeps its sacks", () => {
    const r = newMillRound(x6, rng);
    const wrongs = r.sacks.filter((s) => s !== right(r));
    const after = wrongs.reduce(tapSack, r);
    expect(missedPaddles(after)).toHaveLength(1);
    expect(after.sacks).toEqual(r.sacks);
    expect(currentPaddle(after)).toBe(currentPaddle(r));
  });

  it("ignores taps once the fact is answered, and waits for an answer before moving on", () => {
    const r = newMillRound(x6, rng);
    expect(nextFact(r, rng)).toBe(r);
    const done = tapSack(r, right(r));
    expect(tapSack(done, wrong(r))).toBe(done);
    expect(tapSack(done, right(r))).toBe(done);
  });

  it("can still be golden after being left part-way", () => {
    let r = newMillRound(x6, rng);
    for (let i = 0; i < 4; i++) r = nextFact(tapSack(r, right(r)), rng);
    const kept = structuredClone(r);
    expect(litPaddles(kept)).toHaveLength(4);
    const { round, asked } = play(() => false, kept);
    expect(asked).toHaveLength(5);
    expect(isGolden(round)).toBe(true);
  });

  it("stays finished after its last fact", () => {
    const { round } = play(() => false);
    expect(nextFact(round, rng)).toBe(round);
  });
});

describe("nextWheel", () => {
  const shown = wheelsFor([2]);
  const every = (result: "finished" | "golden"): WheelResults => Object.fromEntries(shown.map((w) => [w.id, result]));
  const next = (results: WheelResults, after = "x2") => nextWheel(shown, results, after, rng).id;

  it("is the first not finished, in page order", () => {
    expect(next({ x2: "finished", x3: "golden" })).toBe("x4");
  });

  it("is then the first not golden", () => {
    expect(next({ ...every("golden"), x5: "finished", "+6": "finished" })).toBe("x5");
  });

  it("is another wheel before the one just finished, unless only that one is left", () => {
    expect(next({ ...every("golden"), x2: "finished", "+6": "finished" })).toBe("+6");
    expect(next({ ...every("golden"), x2: "finished" })).toBe("x2");
  });

  it("is then any other at random, among those shown", () => {
    const got = new Set(Array.from({ length: 300 }, () => next(every("golden"))));
    expect(got.has("x2")).toBe(false);
    expect(got.size).toBe(shown.length - 1);
  });
});

describe("allGolden", () => {
  const golden = (ids: string[]): WheelResults => Object.fromEntries(ids.map((id) => [id, "golden"]));
  const tables = ["x2", "x3", "x4", "x5", "x6", "x7", "x8", "x9"];

  it("is true of a kind once every one of its wheels is golden", () => {
    expect(allGolden(wheels, "times", golden(tables))).toBe(true);
    expect(allGolden(wheels, "times", golden(tables.slice(1)))).toBe(false);
    expect(allGolden(wheels, "times", { ...golden(tables), x9: "finished" })).toBe(false);
    expect(allGolden(wheels, "sums", golden(tables))).toBe(false);
  });

  it("is false of a kind that isn't shown", () => {
    expect(allGolden(wheelsFor([1]), "times", golden(tables))).toBe(false);
  });
});
