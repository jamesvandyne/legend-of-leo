import { describe, expect, it } from "vitest";
import { createWorld3d, goTo, nearestFoe, stepWorld3d, NO_INPUT, type FoeKind } from "../../src/world3d/rules";
import { LOST_SECONDS } from "../../src/world3d/rules/again";
import { REFILL_SECONDS } from "../../src/world3d/rules/here";
import { FOES } from "../../src/world3d/rules/foes/kinds";
import { MAX_HALVES } from "../../src/world3d/rules/hearts";
import { reachableFrom, squareAt } from "../../src/world3d/rules/map";
import { seededRng } from "../../src/world3d/rules/noise";
import { arrowAt } from "../../src/world3d/view/arrow";
import { fieldWith, playFor } from "./helpers";

const slime = (x: number, z = 6.5) => ({ kind: "slime", x, z, left: 99 }) as const;
const swing = { swing: true };

describe("monsters in the forest", () => {
  const spawned = (seed: number, at?: { x: number; z: number }) => {
    const world = createWorld3d("forest", at && { ...at, face: 0 });
    return stepWorld3d(world, NO_INPUT, 0.001, seededRng(seed)).state;
  };

  it("start where Leo can walk to, well away from him", () => {
    for (let seed = 0; seed < 40; seed++) {
      const { leo, here, place } = spawned(seed);
      const reachable = reachableFrom(place.map, place.map.start);
      for (const f of here.foes) {
        const plan = place.foes!.groups.find((g) => g.kind === f.kind)!;
        expect(Math.hypot(f.x - leo.x, f.z - leo.z)).toBeGreaterThan(plan.away - 0.1);
        expect(reachable.has(squareAt(place.map, f.x, f.z))).toBe(true);
      }
    }
  });

  it("are 5 slimes, 3 thornlings and 2 Dokkas", () => {
    const count = (kind: FoeKind) => spawned(1).here.foes.filter((f) => f.kind === kind).length;
    expect([count("slime"), count("thornling"), count("dokka")]).toEqual([5, 3, 2]);
  });

  it("stay as they were while he is somewhere else, but give him room when he is back", () => {
    const world = spawned(3);
    const near = { ...world, here: { ...world.here, foes: world.here.foes.slice(4).map((f) => ({ ...f, x: 11, z: 24 })) } };
    const home = goTo(near, "home", { x: 7, z: 9, face: 0 });
    expect(home.here.foes).toEqual([]);
    const back = stepWorld3d(goTo(home, "forest", { x: 10.8, z: 23.6, face: 0 }), NO_INPUT, 0.001, seededRng(1)).state;
    expect(back.here.foes).toHaveLength(6);
    expect(nearestFoe(back, back.leo)!.distance).toBeGreaterThan(5.9);
  });

  it("come back a while after the last is beaten", () => {
    const { state, types } = playFor(fieldWith([{ ...slime(11.5), hits: 1 }]), swing, 1);
    expect(types).toContain("cleared");
    expect(state.here.foes).toEqual([]);
    expect(playFor(state, {}, REFILL_SECONDS).state.here.foes).toHaveLength(1);
  });
});

describe("how they move", () => {
  it("slimes hop towards Leo when he is near", () => {
    const { state } = playFor(fieldWith([{ kind: "slime", x: 14.5, z: 6.5, left: 0 }]), {}, 0.4);
    expect(state.here.foes[0].x).toBeLessThan(13.5);
    expect(state.here.foes[0].z).toBeCloseTo(6.5);
  });

  it("thornlings chase him from near, and wander from far", () => {
    const x = (at: number) => playFor(fieldWith([{ kind: "thornling", x: at, z: 6.5 }], { x: 2 }), {}, 1).state.here.foes[0].x;
    expect(8 - x(8)).toBeCloseTo(1.9, 1);
    expect(Math.abs(18 - x(18))).toBeLessThan(0.81);
  });

  it("nothing walks through trees or into water", () => {
    for (const wall of ["#", "~"]) {
      const rows = Array.from({ length: 5 }, (_, z) => `${z === 2 ? "L" : "."}....${wall}......`);
      const { state } = playFor(fieldWith([{ kind: "thornling", x: 8, z: 2.5 }], { x: 2.5, z: 2.5 }, rows), {}, 4);
      expect(state.here.foes[0].x).toBeGreaterThanOrEqual(6.3);
    }
  });
});

describe("bumping into Leo", () => {
  it("costs half a heart, knocks him back, and leaves him safe for a second", () => {
    const { state, types } = playFor(fieldWith([slime(11)]), {}, 0.2);
    expect(types).toEqual(["hurt"]);
    expect(state.leo.halves).toBe(MAX_HALVES - 1);
    expect(state.leo.x).toBeLessThan(9.8);
    const stuck = fieldWith([slime(10.6)], { safe: 0.9 });
    expect(playFor(stuck, {}, 0.8).types).toEqual([]);
    expect(playFor(stuck, {}, 1).types).toEqual(["hurt"]);
  });

  it("doesn't happen when he jumps over", () => {
    const run = (jump: boolean) => playFor(fieldWith([slime(12)]), { x: 1, jump }, 0.6);
    expect(run(false).types).toContain("hurt");
    expect(run(true).types).toEqual(["jumped"]);
    expect(run(true).state.leo.x).toBeGreaterThan(12.7);
  });

  it("doesn't happen while something else has hold of him", () => {
    expect(playFor(fieldWith([slime(10.6)], { busy: "sleeping" }), {}, 0.5).types).toEqual([]);
  });
});

describe("the sword", () => {
  it.each([
    ["in front", 12.2, 6.5, true],
    ["to one side", 10.9, 5.2, true],
    ["behind", 9.2, 6.5, false],
    ["out of reach", 12.4, 6.5, false],
  ])("a monster %s", (_, x, z, hit) => {
    expect(playFor(fieldWith([slime(x, z)]), swing, 0.05).types.includes("foeHit")).toBe(hit);
  });

  it("hits each monster once in a swing, and knocks it back", () => {
    const { state, types } = playFor(fieldWith([slime(11.7), slime(11.7, 5.8)]), swing, 0.6);
    expect(types).toEqual(["swung", "foeHit", "foeHit"]);
    expect(state.here.foes.map((f) => f.hits)).toEqual([1, 1]);
    expect(state.here.foes[0].x).toBeGreaterThan(12.5);
  });

  it.each(["slime", "thornling"] as const)("beats a %s after its hits", (kind) => {
    let world = fieldWith([{ ...slime(11.5), kind }]);
    for (let i = 1; i <= FOES[kind].hits; i++) {
      world = { ...world, here: { ...world.here, foes: world.here.foes.map((f) => ({ ...f, x: 11.5, z: 6.5, push: { x: 0, z: 0 } })) } };
      world = playFor(world, swing, 0.4).state;
      expect(world.here.foes).toHaveLength(i < FOES[kind].hits ? 1 : 0);
    }
  });

  it("can't be swung again until the swing ends", () => {
    const { state } = playFor(fieldWith([]), swing, 0.2);
    expect(playFor(state, swing, 0.05).types).not.toContain("swung");
    expect(playFor(state, {}, 0.2).state.leo.swing).toBeNull();
  });
});

describe("what monsters drop", () => {
  const beat = (luck: number, halves = MAX_HALVES) => playFor(fieldWith([{ ...slime(11.5), hits: 1 }, slime(19)], { halves }), swing, 0.05, () => luck).state;

  it("is a gem, a heart if he needs one, or nothing", () => {
    expect(beat(0.1).here.drops[0].kind).toBe("blue");
    expect(beat(0.5).here.drops[0].kind).toBe("green");
    expect(beat(0.1, 2).here.drops[0].kind).toBe("heart");
    expect(beat(0.9).here.drops).toEqual([]);
  });

  it("is his when he walks over it", () => {
    const gem = playFor(beat(0.5), { x: 1 }, 0.6);
    expect(gem.events).toContainEqual({ type: "gem", worth: 1 });
    expect(gem.state).toMatchObject({ gems: 1, here: { drops: [] } });
    expect(playFor(beat(0.1, 2), { x: 1 }, 0.6).state.leo.halves).toBe(4);
  });

  it("goes away in the end", () => {
    expect(playFor(beat(0.5), {}, 15).state.here.drops).toEqual([]);
  });
});

describe("trying again", () => {
  const lost = playFor(fieldWith([slime(10.9), slime(18)], { halves: 1 }), {}, 0.1).state;

  it("waits a moment, and nothing moves until then", () => {
    expect(lost.lost).toBe(true);
    const later = playFor(lost, { x: 1, swing: true }, 0.5).state;
    expect(later).toMatchObject({ lost: true, leo: lost.leo, here: lost.here });
  });

  it("starts him at the beginning with full hearts, and beaten monsters stay beaten", () => {
    const { state, types } = playFor(playFor(lost, {}, LOST_SECONDS).state, swing, 0.05);
    expect(types).toEqual(["again"]);
    expect(state).toMatchObject({ lost: false, leo: { ...lost.place.map.start, halves: MAX_HALVES } });
    expect(state.here.foes).toHaveLength(2);
  });
});

describe("arrowAt", () => {
  it.each([
    ["east", 1, 0],
    ["west", -1, 0],
    ["south", 0, 1],
    ["north", 0, -1],
    ["north-west", -1, -1],
    ["south-east", 1, 1],
  ])("points %s from that side of the picture", (_, east, south) => {
    const { x, y, turn } = arrowAt(east, south, 400, 300);
    expect(Math.sign(Math.round(x - 200))).toBe(east);
    expect(Math.sign(Math.round(y - 150))).toBe(south);
    expect(Math.sign(Math.round(Math.cos(turn) * 9))).toBe(east);
    expect(Math.sign(Math.round(Math.sin(turn) * 9))).toBe(south);
    expect(x).toBeGreaterThan(22);
    expect(x).toBeLessThan(378);
    expect(y).toBeGreaterThan(22);
    expect(y).toBeLessThan(278);
  });
});
