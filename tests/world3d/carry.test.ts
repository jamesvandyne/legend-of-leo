import { describe, expect, it } from "vitest";
import { aimTarget, createWorld3d, goTo, isSwimming, NO_INPUT, stepWorld3d, type World3dState } from "../../src/world3d/rules";
import { MAX_HALVES } from "../../src/world3d/rules/hearts";
import { isOpen, reachableFrom, squareAt } from "../../src/world3d/rules/map";
import { seededRng } from "../../src/world3d/rules/noise";
import { getPlace } from "../../src/world3d/rules/places";
import { fieldWith, OPEN, playFor } from "./helpers";

const slime = (x: number, z = 6.5) => ({ kind: "slime", x, z, left: 99 }) as const;
const withRock = (world: World3dState): World3dState => ({ ...world, leo: { ...world.leo, carry: "rock" } });
const row = (squares: string) => OPEN.map((r, z) => (z === 6 ? squares.padEnd(21, ".") : r));

describe("a rock", () => {
  const world = fieldWith([slime(19)]);
  const lying: World3dState = { ...world, here: { ...world.here, loose: [{ id: 50, what: "rock", x: 11, z: 6.5 }] } };

  it("is picked up from near, carried slowly, and lies where it lands", () => {
    const far = { ...lying, leo: { ...lying.leo, x: 9 } };
    expect(playFor(far, { grab: true }, 0.1).types).toEqual([]);
    const held = playFor(lying, { grab: true }, 0.05);
    expect(held.types).toEqual(["pickedUp"]);
    expect(held.state).toMatchObject({ leo: { carry: "rock" }, here: { loose: [] } });
    expect(playFor(held.state, { x: -1 }, 1).state.leo.x).toBeCloseTo(10.5 - 3.5);
    const { state, types } = playFor({ ...held.state, leo: { ...held.state.leo, face: Math.PI } }, { grab: true }, 1);
    expect(types).toEqual(["threw", "rockLanded"]);
    expect(state.here.loose).toHaveLength(1);
    expect(state.leo.carry).toBeNull();
  });

  it("is thrown with the sword button too, without a swing", () => {
    expect(playFor(withRock(world), { swing: true }, 0.1).types).toEqual(["threw"]);
  });

  it("hits the monster it is aimed at, once, and breaks", () => {
    const { state, types } = playFor(withRock(fieldWith([slime(15.5, 4.5)])), { grab: true }, 1.5);
    expect(types).toEqual(["threw", "rockBroke", "foeHit"]);
    expect(state.here.foes[0].hits).toBe(1);
    expect(state.here.loose).toEqual([]);
  });

  it("follows a monster that moves", () => {
    expect(playFor(withRock(fieldWith([{ kind: "thornling", x: 16.5, z: 5, push: { x: 0, z: 12 } }])), { grab: true }, 1).types).toContain("foeHit");
  });

  it("breaks on a tree, cuts a bush, and sinks in water", () => {
    const thrown = (squares: string) => playFor(withRock(fieldWith([], {}, row(squares))), { grab: true }, 1.5);
    expect(thrown("L............#").types).toContain("rockBroke");
    expect(thrown("L...............o").types).toEqual(expect.arrayContaining(["rockBroke", "bushCut"]));
    const wet = thrown("L...........~~~~~~~");
    expect(wet.types).toContain("splash");
    expect(wet.state.here.loose).toEqual([]);
  });

  it("isn't left behind when he goes somewhere else", () => {
    expect(goTo(withRock(world), "home", { x: 7, z: 9, face: 0 }).leo.carry).toBe("rock");
  });
});

describe("who a rock aims at", () => {
  const aim = (...foes: [number, number][]) => {
    const world = fieldWith(foes.map(([x, z]) => slime(x, z)));
    return aimTarget(world)?.id ?? null;
  };

  it("is the nearest in front of him", () => {
    expect(aim([17, 6.5], [14, 6.5])).toBe(2);
  });

  it("is one he faces before a nearer one to the side", () => {
    expect(aim([13, 8.5], [14, 6.5])).toBe(2);
  });

  it("is nobody behind him, unless they are very close", () => {
    expect(aim([6.5, 6.5])).toBeNull();
    expect(aim([8.6, 6.5])).toBe(1);
  });

  it("is nobody too far away", () => {
    expect(aim([18.5, 6.5])).toBeNull();
  });
});

describe("rocks in the forest", () => {
  it("lie where he can reach them, and come back when he has used them up", () => {
    const { state } = stepWorld3d(createWorld3d("forest"), NO_INPUT, 0.001, seededRng(2));
    const { map, rocks } = state.place;
    const reachable = reachableFrom(map, map.start);
    expect(state.here.loose).toHaveLength(rocks!);
    for (const r of state.here.loose) expect(reachable.has(squareAt(map, r.x, r.z))).toBe(true);
    const few = { ...state, here: { ...state.here, loose: state.here.loose.slice(40) } };
    const back = stepWorld3d(goTo(few, "forest", { x: 12.5, z: 24.5, face: 0 }), NO_INPUT, 0.001, seededRng(2)).state;
    expect(back.here.loose).toHaveLength(rocks!);
  });
});

describe("the shield", () => {
  const met = (x: number, z: number) => playFor(fieldWith([slime(x, z)]), { shield: true }, 0.2);

  it.each([
    ["the front", 11, 6.5],
    ["the left", 10.7, 6],
    ["the right", 10.7, 7],
  ])("stops a monster from %s and pushes it back", (_, x, z) => {
    const { state, types } = met(x, z);
    expect(types).toEqual(["clang"]);
    expect(state.leo.halves).toBe(MAX_HALVES);
    expect(state.leo.x).toBeLessThan(10.5);
    expect(Math.hypot(state.here.foes[0].x - 10.5, state.here.foes[0].z - 6.5)).toBeGreaterThan(1.2);
  });

  it.each([
    ["behind", 10, 6.5],
    ["behind on the left", 10.4, 6],
    ["behind on the right", 10.4, 7],
  ])("doesn't stop one from %s", (_, x, z) => {
    expect(met(x, z).types).toEqual(["hurt"]);
  });

  it("slows him, keeps him facing the same way, and stops him swinging", () => {
    const { state, types } = playFor(fieldWith([slime(19)]), { shield: true, x: -1, swing: true }, 1);
    expect(state.leo.x).toBeCloseTo(10.5 - 1.7);
    expect(state.leo.face).toBeCloseTo(Math.PI / 2);
    expect(types).toEqual([]);
  });

  it("can't come up while he carries something", () => {
    expect(playFor(withRock(fieldWith([])), { shield: true }, 0.1).state.leo.shield).toBe(false);
  });
});

describe("bushes", () => {
  it("are cut by the sword, and then he can walk there", () => {
    const world = fieldWith([slime(19)], {}, row("L..........o"));
    expect(playFor(world, { x: 1 }, 1).state.leo.x).toBeLessThan(11);
    const { state, events } = playFor(world, { swing: true }, 0.4, () => 0.3);
    expect(events).toContainEqual({ type: "bushCut", at: { x: 11.5, z: 6.5 } });
    expect(state.here.drops).toHaveLength(1);
    expect(playFor(state, { x: 1 }, 1).state.leo.x).toBeGreaterThan(13);
    expect(world.place.map.things.filter((t) => t === "bush")).toHaveLength(1);
  });

  it("stay cut when he goes away and comes back", () => {
    const forest = createWorld3d("forest");
    const { map } = forest.place;
    const bush = map.things.indexOf("bush");
    const things = map.things.map((t, i) => (i === bush ? null : t));
    const cut = { ...forest, place: { ...forest.place, map: { ...map, things } } };
    const at = { x: 7, z: 9, face: 0 };
    expect(goTo(goTo(cut, "home", at), "forest", at).place.map.things[bush]).toBeNull();
  });
});

describe("swimming", () => {
  const pond = fieldWith([slime(1.5, 1)], { x: 8 }, OPEN.map((r) => r.slice(0, 10) + "~".repeat(8) + "..."));
  const inWater = playFor(withRock(pond), { x: 1 }, 2);

  it("starts in the water, slower, and he lets go of what he carries", () => {
    expect(inWater.types).toEqual(["swam"]);
    expect(isSwimming(inWater.state.leo)).toBe(true);
    expect(inWater.state.leo.carry).toBeNull();
    const { x } = inWater.state.leo;
    expect(playFor(inWater.state, { x: 1 }, 1).state.leo.x - x).toBeCloseTo(2.6);
  });

  it("stops him jumping, swinging, throwing and using his shield", () => {
    const { state, types } = playFor(inWater.state, { jump: true, swing: true, grab: true, shield: true }, 0.5);
    expect(types).toEqual([]);
    expect(state.leo).toMatchObject({ height: 0, shield: false, swing: null });
  });

  it("ends on the other side", () => {
    const { state, events } = playFor(inWater.state, { x: 1 }, 4);
    expect(events).toContainEqual({ type: "swam", in: false });
    expect(state.leo.x).toBeGreaterThan(18.5);
  });

  it("can start and end anywhere along the edge of the forest's ponds", () => {
    const forest = getPlace("forest");
    const quiet = { ...forest, foes: undefined, rocks: 0 };
    const { map } = forest;
    let edges = 0;
    map.ground.forEach((ground, square) => {
      if (ground !== "water") return;
      const x = (square % map.width) + 0.5;
      const z = Math.floor(square / map.width) + 0.5;
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (!isOpen(map, squareAt(map, x + dx, z + dz))) continue;
        edges++;
        const land = createWorld3d(quiet, { x: x + dx, z: z + dz, face: 0 });
        const wet = playFor(land, { x: -dx, z: -dz }, 0.5).state;
        expect(map.ground[squareAt(map, wet.leo.x, wet.leo.z)]).toBe("water");
        const dry = playFor(wet, { x: dx, z: dz }, 1).state;
        expect(map.ground[squareAt(map, dry.leo.x, dry.leo.z)]).not.toBe("water");
      }
    });
    expect(edges).toBeGreaterThan(20);
  });
});
