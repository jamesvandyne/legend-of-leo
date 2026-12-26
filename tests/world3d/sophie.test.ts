import { describe, expect, it } from "vitest";
import { createWorld3d, goTo, NO_INPUT as still, stepWorld3d, tellSophie, type Input, type Place, type World3dEvent, type World3dState } from "../../src/world3d/rules";
import { isOpen, squareAt } from "../../src/world3d/rules/map";
import { getPlace } from "../../src/world3d/rules/places";
import { sophieStep } from "../../src/world3d/rules/sophie";
import { drawnPlace } from "./helpers";

const east: Input = { ...still, x: 1 };
const apart = ({ leo, sophie }: World3dState) => Math.hypot(leo.x - sophie.x, leo.z - sophie.z);
const from = (at: { x: number; z: number }, { sophie }: World3dState) => Math.hypot(at.x - sophie.x, at.z - sophie.z);
const at = (place: Place, leo: { x: number; z: number }, sophie: { x: number; z: number }): World3dState => {
  const world = createWorld3d(place, { ...leo, face: 0 });
  return { ...world, sophie: { ...world.sophie, ...sophie } };
};

function play(state: World3dState, input: Input, seconds: number, watch?: (s: World3dState) => void) {
  const events: World3dEvent[] = [];
  for (let i = 0; i < Math.round(seconds * 60); i++) {
    const next = stepWorld3d(state, i ? { ...input, jump: false } : input, 1 / 60, () => 0.5);
    state = next.state;
    events.push(...next.events);
    watch?.(state);
  }
  return { state, events: events.map((e) => e.type) };
}

const row = ".".repeat(30);
const field = drawnPlace([row, row, row, `...L${".".repeat(26)}`, row, row, row]);

describe("Sophie following Leo", () => {
  it("starts beside him, awake and with nothing to do", () => {
    const world = createWorld3d("forest");
    expect(apart(world)).toBeLessThan(1.7);
    expect(apart(world)).toBeGreaterThan(0.5);
    expect(world.sophie.task).toBeNull();
  });

  it("keeps up with him, and never pops up out of nowhere", () => {
    const { state, events } = play(createWorld3d(field), east, 5, (s) => expect(apart(s)).toBeLessThan(4.5));
    expect(state.leo.x).toBeGreaterThan(20);
    expect(events).not.toContain("caughtUp");
  });

  it("stops near him and looks at him", () => {
    const { state } = play(play(createWorld3d(field), east, 2).state, still, 3);
    expect(state.sophie.walking).toBe(false);
    expect(apart(state)).toBeGreaterThan(0.6);
    expect(apart(state)).toBeLessThan(2);
    const { sophie, leo } = state;
    expect(Math.cos(sophie.face - Math.atan2(leo.x - sophie.x, leo.z - sophie.z))).toBeGreaterThan(0.99);
  });

  it("doesn't slow him down, even where she stands", () => {
    const world = at(field, { x: 3.5, z: 3.5 }, { x: 4.2, z: 3.5 });
    const alone = at(field, { x: 3.5, z: 3.5 }, { x: 25, z: 1 });
    expect(play(world, east, 1).state.leo.x).toBe(play(alone, east, 1).state.leo.x);
  });

  it("jumps once, a moment after he does", () => {
    let hops = 0;
    let up = false;
    let first = 0;
    let frame = 0;
    const { state } = play(createWorld3d(field), { ...still, jump: true }, 2, ({ sophie }) => {
      frame++;
      if (sophie.height > 0 && !up) hops++;
      if (sophie.height > 0 && !first) first = frame;
      up = sophie.height > 0;
    });
    expect(hops).toBe(1);
    expect(first / 60).toBeGreaterThan(0.1);
    expect(state.sophie.height).toBe(0);
  });

  it("goes round what is in the way", () => {
    const place = drawnPlace(["............", ".....####...", "......L.#...", ".....####...", "............"]);
    const { state, events } = play(at(place, { x: 7.5, z: 2.5 }, { x: 10.5, z: 2.5 }), still, 5);
    expect(apart(state)).toBeLessThan(2);
    expect(events).not.toContain("caughtUp");
  });

  it("swims after him, more slowly than she runs, and walks out again", () => {
    const place = drawnPlace(["....~~~~~~....", "L...~~~~~~....", "....~~~~~~...."]);
    const start = at(place, { x: 12.5, z: 1.5 }, { x: 6, z: 1.5 });
    let deepest = 0;
    const { state, events } = play(start, still, 6, ({ sophie }) => (deepest = Math.max(deepest, sophie.depth)));
    expect(deepest).toBeGreaterThan(0.9);
    expect(state.sophie.depth).toBeLessThan(0.05);
    expect(apart(state)).toBeLessThan(2);
    expect(events).not.toContain("caughtUp");
    expect(play(start, still, 0.8).state.sophie.x).toBeLessThan(6 + 0.8 * 5.2 * 0.85);
  });

  it("catches up at once when she is far behind", () => {
    const { state, events } = play(at(field, { x: 3.5, z: 3.5 }, { x: 25, z: 3.5 }), still, 0.1);
    expect(events).toEqual(["caughtUp"]);
    expect(apart(state)).toBeLessThan(1.7);
  });

  it("catches up when there is no way to him", () => {
    const place = drawnPlace([".........", "####.....", "L..#.....", "####.....", "........."]);
    const { state, events } = play(at(place, { x: 1, z: 2.5 }, { x: 6, z: 2.5 }), still, 5);
    expect(events.filter((e) => e === "caughtUp")).toHaveLength(1);
    expect(state.sophie.x).toBeLessThan(3);
    expect(apart(state)).toBeLessThan(2);
  });

  it("follows him to a new place, and starts beside him", () => {
    const told = tellSophie(createWorld3d("forest"), { type: "goTo", x: 14, z: 24 });
    const world = goTo(told, "home", { x: 7, z: 9.4, face: Math.PI });
    expect(apart(world)).toBeLessThan(1.7);
    expect(world.sophie.task).toBeNull();
    expect(isOpen(world.place.map, squareAt(world.place.map, world.sophie.x, world.sophie.z))).toBe(true);
  });

  it("stays with him on a long walk through the real forest", () => {
    // Along the winding path as far as it lets him.
    let state = createWorld3d("forest");
    let popped = 0;
    for (const [x, z] of [[1, 0], [1, 1], [1, -1], [0, 1], [1, 0], [-1, 0], [0, -1], [1, 0]]) {
      const next = play(state, { ...still, x, z }, 4, (s) => expect(apart(s)).toBeLessThan(7.6));
      state = next.state;
      popped += next.events.filter((e) => e === "caughtUp").length;
    }
    expect(popped).toBe(0);
  });
});

describe("Sophie and monsters", () => {
  const foe = { x: 6, z: 3.5 };
  const bark = (seconds: number, near = foe, start = createWorld3d(field)) => {
    const step = sophieStep(() => near);
    let world = start;
    let barks = 0;
    for (let i = 0; i < seconds * 60; i++) world = step(world, still, 1 / 60, (e) => void (e.type === "barked" && barks++), () => 0.5);
    return { barks, world };
  };

  it("barks at one that is near, now and then, and looks at it", () => {
    expect(bark(10).barks).toBeGreaterThan(3);
    expect(bark(10).barks).toBeLessThan(8);
    const { sophie } = bark(2.02).world;
    expect(Math.sin(sophie.face)).toBeGreaterThan(0.5);
  });

  it("is quiet when it is far away, and when Leo is out of hearts", () => {
    expect(bark(10, { x: 20, z: 3.5 }).barks).toBe(0);
    expect(bark(10, foe, { ...createWorld3d(field), lost: true }).barks).toBe(0);
  });
});

describe("telling Sophie what to do", () => {
  const maze = drawnPlace([
    "L........",
    "########.",
    ".........",
    ".########",
    ".........",
    "########.",
    "...#.....",
    "...#.....",
  ]);

  it("runs somewhere far off, round corners, and waits there", () => {
    const there = { x: 5.2, z: 6.8 };
    const { state, events } = play(tellSophie(createWorld3d(maze), { type: "goTo", ...there }), still, 12);
    expect(state.sophie).toMatchObject({ there: true, walking: false });
    expect(from(there, state)).toBeLessThan(0.5);
    expect(events).not.toContain("caughtUp");
    expect(from(there, play(state, still, 3).state)).toBeLessThan(0.5);
  });

  it("gets anywhere, even where there is no way", () => {
    const { state, events } = play(tellSophie(createWorld3d(maze), { type: "goTo", x: 1.5, z: 7.5 }), still, 14);
    expect(state.sophie.there).toBe(true);
    expect(from({ x: 1.5, z: 7.5 }, state)).toBeLessThan(0.5);
    expect(events.filter((e) => e === "caughtUp")).toHaveLength(1);
  });

  it("gets near to a spot she can't stand on, like a ball against a tree", () => {
    const place = drawnPlace(["L......#..", "..........", ".........."]);
    const { state, events } = play(tellSophie(createWorld3d(place), { type: "goTo", x: 7.5, z: 0.5 }), still, 4);
    expect(state.sophie.there).toBe(true);
    expect(from({ x: 7.5, z: 0.5 }, state)).toBeLessThan(1.5);
    expect(events).toEqual([]);
  });

  it("reaches every open square of the forest from its start", () => {
    const forest = createWorld3d("forest");
    const { map } = getPlace("forest");
    for (let square = 0; square < map.things.length; square += 211) {
      if (!isOpen(map, square)) continue;
      const spot = { x: (square % map.width) + 0.5, z: Math.floor(square / map.width) + 0.5 };
      const { state } = play(tellSophie(forest, { type: "goTo", ...spot }), still, 25);
      expect(state.sophie.there, JSON.stringify(spot)).toBe(true);
      expect(from(spot, state)).toBeLessThan(0.5);
    }
  });

  it("follows a spot that moves, then follows Leo again", () => {
    let state = createWorld3d(field);
    for (let i = 0; i < 180; i++) state = stepWorld3d(tellSophie(state, { type: "goTo", x: 5 + i / 30, z: 1.5 }), still, 1 / 60).state;
    expect(from({ x: 11, z: 1.5 }, state)).toBeLessThan(0.7);
    expect(apart(play(tellSophie(state, null), still, 5).state)).toBeLessThan(2);
  });

  it("naps in her bed until she is called", () => {
    const home = createWorld3d("home");
    const { state } = play(tellSophie(home, { type: "nap", x: 4.6, z: 2.4, face: -0.6 }), still, 6);
    expect(state.sophie).toMatchObject({ there: true, x: 4.6, z: 2.4, face: -0.6, walking: false });
    const { state: up } = play(tellSophie(state, null), still, 4);
    expect(apart(up)).toBeLessThan(2);
  });

  it("gets on something solid, stays on it as it moves, and hops off beside it", () => {
    const place = drawnPlace(["........", "...xx...", "L.......", "........"]);
    const seat = { type: "seat", x: 4, z: 1.5, height: 0.6, face: 1 } as const;
    let { state, events } = play(tellSophie(createWorld3d(place), seat), still, 4);
    expect(state.sophie).toMatchObject({ there: true, x: 4, z: 1.5, height: 0.6, face: 1 });
    expect(events[0]).toBe("barked");
    state = stepWorld3d(tellSophie(state, { ...seat, x: 4.2, height: 0.9 }), still, 1 / 60).state;
    expect(state.sophie).toMatchObject({ there: true, x: 4.2, height: 0.9 });
    const off = tellSophie(state, null);
    expect(isOpen(place.map, squareAt(place.map, off.sophie.x, off.sophie.z))).toBe(true);
    const { state: down } = play(off, still, 3);
    expect(down.sophie.height).toBe(0);
    expect(apart(down)).toBeLessThan(2);
  });

  it("barks for joy on a ride, but not on a quiet one", () => {
    const barks = (quiet: boolean) =>
      play(tellSophie(createWorld3d(field), { type: "seat", x: 4, z: 3, height: 1, face: 0, quiet }), still, 12).events.filter((e) => e === "barked").length;
    expect(barks(false)).toBeGreaterThan(2);
    expect(barks(true)).toBe(0);
  });
});
