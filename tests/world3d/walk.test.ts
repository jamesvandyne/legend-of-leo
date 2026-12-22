import { describe, expect, it } from "vitest";
import {
  createWorld3d,
  LEO_RADIUS,
  stepWorld3d,
  WALK_SPEED,
  type Input,
  type World3dEvent,
  type World3dState,
  type WorldMap,
} from "../../src/world3d/rules";
import type { Ground, Thing } from "../../src/world3d/rules/map";

/** A map from a drawing: # tree, o bush, r rock, * flowers, ~ water, L Leo. */
function draw(...rows: string[]): WorldMap {
  const cells = rows.join("").split("");
  const width = rows[0].length;
  const leo = cells.indexOf("L");
  const things: Record<string, Thing> = { "#": "tree", o: "bush", r: "rock", "*": "flowers" };
  return {
    width,
    depth: rows.length,
    ground: cells.map((c): Ground => (c === "~" ? "water" : "grass")),
    things: cells.map((c) => things[c] ?? null),
    start: { x: (leo % width) + 0.5, z: Math.floor(leo / width) + 0.5 },
  };
}

const still: Input = { x: 0, z: 0, jump: false };
const east: Input = { ...still, x: 1 };

/** Play for some seconds at 60 frames a second. */
function play(state: World3dState, input: Input, seconds: number) {
  const events: World3dEvent[] = [];
  let highest = 0;
  for (let i = 0; i < Math.round(seconds * 60); i++) {
    const next = stepWorld3d(state, i ? { ...input, jump: false } : input, 1 / 60);
    state = next.state;
    events.push(...next.events);
    highest = Math.max(highest, state.leo.height);
  }
  return { ...state, events, highest };
}

const field = createWorld3d(draw("..........", "..........", ".L........", "..........", ".........."));

describe("walking", () => {
  it("goes the way he is told, at walking speed", () => {
    const { leo } = play(field, east, 1);
    expect(leo.x).toBeCloseTo(1.5 + WALK_SPEED, 5);
    expect(leo.z).toBe(2.5);
    expect(leo.walking).toBe(true);
    expect(leo.face).toBeCloseTo(Math.PI / 2, 2);
  });

  it("is no faster diagonally", () => {
    const { leo } = play(field, { ...still, x: 1, z: 1 }, 0.4);
    expect(Math.hypot(leo.x - 1.5, leo.z - 2.5)).toBeCloseTo(WALK_SPEED * 0.4, 5);
  });

  it("is slower with a stick held half way, and ignores a slight touch", () => {
    expect(play(field, { ...still, x: 0.5 }, 1).leo.x).toBeCloseTo(1.5 + WALK_SPEED / 2, 5);
    expect(play(field, { ...still, x: 0.1 }, 1).leo).toMatchObject({ x: 1.5, walking: false });
  });

  it("stands still, facing the same way, when let go", () => {
    const walked = play(field, east, 0.5);
    const { leo } = play(walked, still, 0.5);
    expect(leo).toEqual({ ...walked.leo, walking: false });
  });

  it("turns the shorter way round", () => {
    const facing = (face: number): World3dState => ({ ...field, leo: { ...field.leo, face } });
    const { leo } = stepWorld3d(facing(3), { ...still, x: -0.1, z: -1 }, 1 / 60).state;
    expect(leo.face).toBeGreaterThan(3);
    expect(leo.face).toBeLessThan(3.3);
  });

  it.each(["#", "o", "r", "~"])("is stopped by %s", (thing) => {
    const { leo } = play(createWorld3d(draw(`L.${thing}..`)), east, 2);
    expect(leo.x).toBeLessThanOrEqual(2 - LEO_RADIUS);
    expect(leo.x).toBeGreaterThan(1.6);
  });

  it("walks through flowers", () => {
    expect(play(createWorld3d(draw("L.*....")), east, 1).leo.x).toBeGreaterThan(4);
  });

  it("stays on the map", () => {
    const { leo } = play(createWorld3d(draw("...", ".L.", "...")), { ...still, x: -1, z: -1 }, 2);
    expect(leo.x).toBeGreaterThanOrEqual(LEO_RADIUS);
    expect(leo.z).toBeGreaterThanOrEqual(LEO_RADIUS);
  });

  it("slides along what he walks into", () => {
    const { leo } = play(createWorld3d(draw(".#", ".#", "L#", ".#", ".#", ".#")), { ...still, x: 1, z: 1 }, 0.5);
    expect(leo.x).toBeLessThan(1);
    expect(leo.z).toBeGreaterThan(3.5);
  });

  it("doesn't pass through a tree in one slow frame", () => {
    const { leo } = stepWorld3d(createWorld3d(draw("L#....")), east, 0.5).state;
    expect(leo.x).toBeLessThan(1);
  });
});

describe("jumping", () => {
  const jump: Input = { ...still, jump: true };

  it("goes up, comes down and lands once", () => {
    const { leo, events, highest } = play(field, jump, 1);
    expect(events).toEqual([{ type: "jumped" }, { type: "landed" }]);
    expect(highest).toBeGreaterThan(1);
    expect(leo).toMatchObject({ height: 0, rise: 0, x: 1.5, z: 2.5 });
  });

  it("can't jump again in the air", () => {
    const up = play(field, jump, 0.2);
    expect(play(up, jump, 0.1).events).toEqual([]);
  });

  it("keeps walking in the air, but not over a tree", () => {
    expect(play(field, { ...east, jump: true }, 0.4).leo.x).toBeCloseTo(1.5 + WALK_SPEED * 0.4, 5);
    expect(play(createWorld3d(draw("L.#....")), { ...east, jump: true }, 0.6).leo.x).toBeLessThan(2);
  });

  it("jumps once in a slow frame", () => {
    expect(stepWorld3d(field, jump, 0.1).events).toEqual([{ type: "jumped" }]);
  });
});
