import { describe, expect, it } from "vitest";
import { strings3d } from "../../src/text/world3d";
import { createWorld3d, NO_INPUT, stepWorld3d, stationNear, type Input, type Station, type World3dState } from "../../src/world3d/rules";
import { healLeo, hurtLeo, MAX_HALVES } from "../../src/world3d/rules/hearts";
import { getPlace } from "../../src/world3d/rules/places";
import { drawnPlace } from "./helpers";

const east: Input = { ...NO_INPUT, x: 1 };
const exits = [{ kind: "stone", x: 4.5, z: 0.5, to: "home", arrive: { x: 7, z: 9.4, face: Math.PI } }] as const;

function play(state: World3dState, input: Input, seconds: number) {
  const { state: next, events } = stepWorld3d(state, input, seconds);
  return { ...next, events };
}

describe("ways out", () => {
  it("take Leo to another place, facing the way they say", () => {
    const { place, leo } = play(play(createWorld3d(drawnPlace(["L......"], { exits })), east, 0.85), NO_INPUT, 0.3);
    expect(place.id).toBe("home");
    expect(leo).toMatchObject({ z: 9.4, face: Math.PI });
  });

  it("don't send him straight back", () => {
    const door = getPlace("home").exits[0];
    const at = createWorld3d("home", { x: door.x, z: door.z - 0.3, face: 0 });
    expect(play(at, NO_INPUT, 2).place.id).toBe("home");
    const away = play(at, { ...NO_INPUT, z: -1 }, 0.5);
    expect(away.exitsOpen).toBe(true);
    expect(play(away, { ...NO_INPUT, z: 1 }, 1).place.id).toBe("forest");
  });

  it("aren't taken in the air", () => {
    const open = { ...createWorld3d(drawnPlace(["....L.."], { exits })), exitsOpen: true };
    expect(play({ ...open, leo: { ...open.leo, height: 1 } }, NO_INPUT, 0.05).place.id).toBe("forest");
  });
});

describe("stations", () => {
  const station = (x: number): Station => ({ x, z: 0.5, reach: 1, hint: strings3d.home, use: { type: "open", screen: "bakery" } });

  it("are used with grab, the nearest first, and only from near", () => {
    const world = createWorld3d(drawnPlace(["L......"], { stations: [station(1.3), station(0.9), station(5)] }));
    expect(stationNear(world)?.x).toBe(0.9);
    expect(play(world, { ...NO_INPUT, grab: true }, 0.2).events).toEqual([{ type: "opened", screen: "bakery" }]);
    expect(play(world, NO_INPUT, 0.2).events).toEqual([]);
    expect(stationNear({ ...world, leo: { ...world.leo, x: 3 } })).toBeNull();
  });
});

describe("hearts", () => {
  const world = createWorld3d(drawnPlace([".......", "...L...", "......."]));
  const from = { x: 2.5, z: 1.5 };
  const quiet = () => {};

  it("are lost once a second at most, with a knock away", () => {
    const hurt = hurtLeo(world, 1, from, quiet);
    expect(hurt.leo.halves).toBe(MAX_HALVES - 1);
    expect(hurtLeo(hurt, 1, from, quiet)).toBe(hurt);
    expect(play(hurt, NO_INPUT, 0.3).leo.x).toBeGreaterThan(3.8);
    expect(hurtLeo(play(hurt, NO_INPUT, 1.1), 1, from, quiet).leo.halves).toBe(MAX_HALVES - 2);
  });

  it("run out", () => {
    const events: string[] = [];
    const lost = hurtLeo(world, 99, from, (e) => events.push(e.type));
    expect(lost).toMatchObject({ lost: true, leo: { halves: 0 } });
    expect(events).toEqual(["hurt", "lost"]);
  });

  it("come back, but never past full", () => {
    const hurt = hurtLeo(world, 3, from, quiet);
    expect(healLeo(hurt, 2, quiet).leo.halves).toBe(MAX_HALVES - 1);
    expect(healLeo(hurt, 9, quiet).leo.halves).toBe(MAX_HALVES);
    expect(healLeo(world, 1, quiet)).toBe(world);
  });
});
