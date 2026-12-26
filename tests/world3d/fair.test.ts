import { describe, expect, it } from "vitest";
import { createWorld3d, goTo, stationNear, type Input, type World3dState } from "../../src/world3d/rules";
import { aimOf, canTickets, cansDown, canToss, PILED_CANS, SHELF, tumble, type Can, type Cans } from "../../src/world3d/rules/cans";
import { leaveFair, WATCH_FROM, type FairGame, type FairResult } from "../../src/world3d/rules/fair";
import { seededRng } from "../../src/world3d/rules/noise";
import { HOLES, whackTickets, type PopUp, type Whack } from "../../src/world3d/rules/whack";
import { hintFor } from "../../src/world3d/hints";
import { cuesFor3d } from "../../src/world3d/sound";
import { countsFor, wordsFor } from "../../src/world3d/view/fairStatus";
import { toPlain } from "../../src/text";
import { strings3d } from "../../src/text/world3d";
import { addFairRound } from "../../src/world/fairWins";
import { NO_FUN } from "../../src/world/progress";
import { playFor } from "./helpers";

const at = { whack: { x: 4.1, z: 8.35, face: 0 }, cans: { x: 10.6, z: 6.4, face: 0 } };
const start = (game: FairGame, press: Partial<Input> = { grab: true }) => playFor(createWorld3d("toys", at[game]), press, 1 / 60);
const whackOf = (world: World3dState) => world.fair!.round as Whack;
const cansOf = (world: World3dState) => world.fair!.round as Cans;
const resultOf = (events: readonly { type: string }[]) => events.filter((e) => e.type === "fairOver").map((e) => (e as unknown as { result: FairResult }).result);

describe("Whack-a-Slime", () => {
  const up = (more: Partial<PopUp> = {}): PopUp => ({ mood: "up", out: 1, left: 1, gold: false, face: 0, ...more });
  /** Well into a round, with these slimes out and no more to come. */
  const withSlimes = (slimes: Record<number, PopUp>, leo: Partial<World3dState["leo"]> = {}) => {
    const world = start("whack").state;
    const round = whackOf(world);
    return {
      ...world,
      leo: { ...world.leo, ...leo },
      fair: { over: null, round: { ...round, ready: 0, left: 20, next: 99, slimes: round.slimes.map((s, i) => slimes[i] ?? s) } },
    };
  };

  it("starts at the podium, with Leo on the mat and free to walk", () => {
    const { state, types } = start("whack");
    expect(types).toContain("fairStarted");
    expect(state.leo).toMatchObject({ x: 4.1, z: 6.45, face: Math.PI, busy: null });
    expect(playFor(state, { x: 1 }, 0.5).state.leo.x).toBeGreaterThan(5.5);
    expect(stationNear(state)).toBeNull();
  });

  it("scores 1 for a slime and 3 for a gold one, once each", () => {
    const { state, events } = playFor(withSlimes({ 6: up(), 7: up({ gold: true }) }, { x: 3.4 }), { swing: true }, 0.35);
    expect(events.filter((e) => e.type === "slimeWhacked")).toHaveLength(2);
    expect(whackOf(state).score).toBe(4);
  });

  it("misses what is behind him, too far off, or hardly out", () => {
    const score = (world: World3dState) => whackOf(playFor(world, { swing: true }, 0.35).state).score;
    expect(score(withSlimes({ 7: up() }, { face: 0 }))).toBe(0);
    expect(score(withSlimes({ 1: up() }))).toBe(0);
    expect(score(withSlimes({ 7: up({ mood: "sinking", out: 0.3 }) }))).toBe(0);
    expect(whackOf(playFor(withSlimes({ 7: up() }), {}, 0.35).state).score).toBe(0);
  });

  it("lasts 30 seconds, with slimes faster and faster", () => {
    const rng = seededRng(4);
    const early = playFor(start("whack").state, {}, 11.2, rng);
    const late = playFor(playFor(early.state, {}, 10, rng).state, {}, 9.8, rng);
    const count = (events: readonly { type: string }[]) => events.filter((e) => e.type === "slimeUp").length;
    expect(count(late.events)).toBeGreaterThan(count(early.events) + 3);
    expect(late.state.fair?.over).toBeNull();
    const end = playFor(late.state, {}, 0.5, rng);
    expect(resultOf(end.events)).toEqual([{ game: "whack", score: 0, tickets: 0 }]);
    expect(playFor(end.state, {}, 1, rng).state.fair).toMatchObject({ round: { slimes: HOLES.map(() => ({ mood: "down" })) } });
  });

  it("gives a ticket for every 3 points, rounded up", () => {
    expect([0, 1, 3, 4, 30].map(whackTickets)).toEqual([0, 1, 1, 2, 10]);
  });
});

describe("Knock Down the Cans", () => {
  /** Throw as soon as the arrow points this far to the side, a ball for each. */
  const throwAt = (sides: readonly (number | ((game: Cans) => number))[], seed: number) => {
    const rng = seededRng(seed);
    let { state } = start("cans");
    const events: { type: string }[] = [];
    let ball = 0;
    for (let i = 0; i < 60 * 40 && !state.fair!.over; i++) {
      const game = cansOf(state);
      const wanted = sides[ball];
      const side = typeof wanted === "function" ? wanted(game) : wanted;
      const now = wanted !== undefined && canToss(game) && Math.abs(Math.tan(aimOf(game)) * -4 - side) < 0.03;
      if (now) ball++;
      const next = playFor(state, { swing: now }, 1 / 60, rng);
      state = next.state;
      events.push(...next.events);
    }
    return { state, events, result: resultOf(events)[0] };
  };
  /** At the middle, then at what is left. */
  const nearestLeft = (game: Cans) => (game.cans.find((c) => c.height > SHELF.height)?.x ?? SHELF.x) - SHELF.x;

  it("doesn't throw with the press that starts it, or walk or swing", () => {
    const { state } = start("cans");
    expect(cansOf(state)).toMatchObject({ balls: 3, tosses: [] });
    const after = playFor(state, { x: 1, swing: true, jump: true }, 0.3);
    expect(after.types).not.toContain("swung");
    expect(after.types).not.toContain("jumped");
    expect(after.state.leo).toMatchObject({ x: 10.6, z: 6.3, busy: "throwing" });
    expect(cansOf(after.state).balls).toBe(2);
  });

  it("throws one ball a press, after a short wait", () => {
    const first = playFor(start("cans").state, { swing: true }, 0.1).state;
    expect(cansOf(playFor(first, { swing: true }, 0.1).state).balls).toBe(2);
    expect(cansOf(playFor(playFor(first, {}, 0.7).state, { grab: true }, 0.1).state).balls).toBe(1);
  });

  it.each([1, 2, 3, 4, 5, 6, 7, 8])("can be won with three good throws (%d)", (seed) => {
    const { result, state } = throwAt([0, nearestLeft, nearestLeft], seed);
    expect(result).toEqual({ game: "cans", down: 6, tickets: 5 });
    expect(state.leo.busy).toBeNull();
  });

  it("wins nothing when every ball goes wide", () => {
    const { result, events } = throwAt([0.8, 0.8, -0.8], 1);
    expect(result).toEqual({ game: "cans", down: 0, tickets: 0 });
    expect(events.some((e) => e.type === "canHit")).toBe(false);
  });

  it("always comes to an end", () => {
    for (let seed = 0; seed < 40; seed++) {
      const side = seededRng(seed + 100);
      const { result } = throwAt([side() - 0.5, side() - 0.5, side() - 0.5], seed);
      expect(result, `seed ${seed}`).toBeDefined();
    }
  });

  it("brings down every can that has lost what it stood on, and no other", () => {
    const without = (i: number) => PILED_CANS.map((c, j): Can => (j === i ? { ...c, mood: "lying", x: 3, height: 0.13 } : c));
    // A can lying far off moves nothing, but one in the air starts it.
    const fallen = (i: number) => {
      const spark: Can = { ...PILED_CANS[0], mood: "flying", x: 5, height: 1 };
      return tumble([...without(i), spark], [], 0.01, () => {}, () => 0.5).cans.slice(0, 6).flatMap((c, j) => (j !== i && c.mood !== "standing" ? [j] : []));
    };
    expect(fallen(0)).toEqual([3, 5]);
    expect(fallen(1)).toEqual([3, 4, 5]);
    expect(fallen(2)).toEqual([4, 5]);
    expect(fallen(5)).toEqual([]);
  });

  it("counts a can only when it is off the shelf", () => {
    const game = cansOf(start("cans").state);
    const lying = (height: number): Can => ({ ...PILED_CANS[5], mood: "lying", height });
    expect(cansDown({ ...game, cans: [...PILED_CANS.slice(0, 5), lying(SHELF.height + 0.13)] })).toBe(0);
    expect(cansDown({ ...game, cans: [...PILED_CANS.slice(0, 5), lying(0.13)] })).toBe(1);
    expect([0, 2, 3, 5, 6].map(canTickets)).toEqual([0, 0, 1, 1, 5]);
  });
});

describe("a round", () => {
  it("ends with nothing when Leo walks out of the shop", () => {
    const playing = playFor(start("whack").state, {}, 3).state;
    const byDoor = { ...playing, exitsOpen: true, leo: { ...playing.leo, x: 7, z: 9.4 } };
    const { state, types } = playFor(byDoor, { z: 1 }, 2);
    expect(state.place.id).toBe("town");
    expect(state.fair).toBeNull();
    expect(types).not.toContain("fairOver");
    expect(goTo(state, "toys", at.whack).fair).toBeNull();
  });

  it.each(["whack", "cans"] as const)("ends with nothing when the 3D world is left (%s)", (game) => {
    const left = leaveFair(playFor(start(game).state, {}, 2).state);
    expect(left).toMatchObject({ fair: null, leo: { busy: null } });
    const later = playFor(left, { x: -1 }, 40);
    expect(later.types).not.toContain("fairOver");
    expect(later.state.leo.x).toBeLessThan(left.leo.x);
  });

  it("isn't started again by a button still being pressed, but can be a moment later", () => {
    const world = start("cans").state;
    const over = { ...world, leo: { ...world.leo, busy: null }, fair: { ...world.fair!, over: { result: { game: "cans", down: 0, tickets: 0 }, since: 0 } as const } };
    expect(playFor(over, { grab: true }, 0.1).types).not.toContain("fairStarted");
    const rested = playFor(over, {}, 1.1).state;
    expect(hintFor(rested)).toBe(strings3d.fair.playCans);
    expect(playFor(rested, { grab: true }, 0.1).types).toContain("fairStarted");
    expect(playFor(over, {}, 5.1).state.fair).toBeNull();
  });

  it("is watched by Sophie from the side, and she follows Leo after it", () => {
    for (const game of ["whack", "cans"] as const) {
      const { state } = playFor(start(game).state, {}, 4);
      expect(Math.hypot(state.sophie.x - WATCH_FROM.x, state.sophie.z - WATCH_FROM.z)).toBeLessThan(0.5);
      const walked = playFor(leaveFair(state), { z: 1 }, 1).state;
      expect(walked.sophie.task).toBeNull();
    }
  });
});

describe("what is said, heard and saved", () => {
  const whack = (score: number): FairResult => ({ game: "whack", score, tickets: whackTickets(score) });
  const cans = (down: number): FairResult => ({ game: "cans", down, tickets: canTickets(down) });
  const says = (result: FairResult, best: number) => wordsFor(result, best).map((w) => toPlain(w.en));

  it("says how it went", () => {
    expect(says(whack(7), 5)).toEqual(["Time! Score: 7", "New best!", "+3 tickets"]);
    expect(says(whack(5), 5)).toEqual(["Time! Score: 5", "+2 tickets"]);
    expect(says(cans(6), 0)).toEqual(["You knocked them all down!", "+5 tickets"]);
    expect(says(cans(3), 0)).toEqual(["3 of 6 cans down. Try again!", "+1 ticket"]);
    expect(says(cans(2), 0)).toEqual(["2 of 6 cans down. Try again!"]);
    expect(countsFor(start("cans").state.fair!, 0).map((c) => c[1])).toEqual(["3", "0 / 6"]);
    expect(countsFor(start("whack").state.fair!, 12).map((c) => c[1])).toEqual(["0", "30", "12"]);
  });

  it("has a sound for each", () => {
    const cue = (result: FairResult) => cuesFor3d([{ type: "fairOver", result }]).map((c) => c.name);
    expect([whack(3), cans(6), cans(5)].flatMap(cue)).toEqual(["whackOver", "cansAllDown", "cansLeft"]);
    const spot = { x: 0, z: 0 };
    expect(cuesFor3d([{ type: "slimeWhacked", gold: true, at: spot }, { type: "slimeUp", gold: false }]).map((c) => c.name)).toEqual(["goldSlimeWhacked", "slimePops"]);
  });

  it("adds the tickets and keeps the best score", () => {
    const once = addFairRound(NO_FUN, whack(10));
    expect(once).toEqual({ ...NO_FUN, tickets: 4, whackBest: 10 });
    expect(addFairRound(addFairRound(once, whack(4)), cans(6))).toEqual({ ...NO_FUN, tickets: 11, whackBest: 10 });
  });
});
