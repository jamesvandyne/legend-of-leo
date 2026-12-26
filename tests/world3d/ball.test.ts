import { describe, expect, it } from "vitest";
import { strings3d } from "../../src/text/world3d";
import { createWorld3d, NO_INPUT, stationNear, stepWorld3d, type Input, type World3dState } from "../../src/world3d/rules";
import { ballNear, dogBringsBall, dogTakesBall, holdsBall, stepBall } from "../../src/world3d/rules/ball";
import { fits, isOpen, squareAt } from "../../src/world3d/rules/map";
import { getPlace } from "../../src/world3d/rules/places";
import { LEO_RADIUS } from "../../src/world3d/rules/walk";
import { drawnPlace } from "./helpers";

const press: Input = { ...NO_INPUT, grab: true };

function play(state: World3dState, input: Input, seconds: number) {
  const { state: next, events } = stepWorld3d(state, input, seconds);
  return { world: next, events: events.map((e) => e.type) };
}

/** The ball by itself, with nobody to fetch it. */
function roll(state: World3dState, seconds: number) {
  const events: string[] = [];
  for (let t = 0; t < seconds; t += 0.05) state = stepBall(state, NO_INPUT, 0.05, (e) => events.push(e.type), () => 0.5);
  return { world: state, events };
}

const field = drawnPlace(["...............", "L.............x", "..............."], { ball: { x: 1, z: 1.5 } });
const east = Math.PI / 2;
const holding = play(createWorld3d(field, { x: 0.5, z: 1.5, face: east }), press, 0.05).world;

describe("the red ball", () => {
  it("is picked up from near, and carried", () => {
    expect(holdsBall(holding)).toBe(true);
    const { ball, leo } = play(holding, { ...NO_INPUT, x: 1 }, 1).world;
    expect(ball!.x).toBeCloseTo(leo.x, 0);
    expect(ball!.height).toBeGreaterThan(1);
    const far = createWorld3d(field, { x: 6.5, z: 1.5, face: 0 });
    expect(holdsBall(play(far, press, 0.05).world)).toBe(false);
  });

  it("flies the way Leo faces, bounces, and comes to rest", () => {
    const { world, events } = play(holding, press, 0.05);
    expect(events).toEqual(["ballThrown"]);
    expect(world.ball!.state).toBe("flying");
    const later = roll(world, 6);
    expect(later.events).toContain("ballBounced");
    expect(later.world.ball).toMatchObject({ state: "resting", height: 0 });
    expect(later.world.ball!.x).toBeGreaterThan(5);
    expect(later.world.ball!.z).toBeCloseTo(1.5);
  });

  it("can be picked up again where it lies", () => {
    const { world } = roll(play(holding, press, 0.05).world, 6);
    const beside = { ...world, leo: { ...world.leo, x: world.ball!.x - 0.5 } };
    expect(ballNear(beside)).toBe(true);
    expect(holdsBall(play(beside, press, 0.05).world)).toBe(true);
  });

  it("comes before stations when held, and when not if it is nearer", () => {
    const station = { x: 0.9, z: 1.5, reach: 1, hint: strings3d.home, use: { type: "open", screen: "bakery" } } as const;
    const near = createWorld3d({ ...field, stations: [station] }, { x: 0.5, z: 1.5, face: east });
    expect(play(near, press, 0.05).events).toEqual(["opened"]);
    const held = { ...near, ball: holding.ball };
    expect(stationNear(held)).toBeNull();
    expect(play(held, press, 0.05).events).toEqual(["ballThrown"]);
  });

  it("isn't picked up with a rock in his hands, and stops him raising his shield", () => {
    const near = createWorld3d(field, { x: 0.5, z: 1.5, face: east });
    const full = { ...near, leo: { ...near.leo, carry: "rock" as const } };
    expect(ballNear(full)).toBe(false);
    expect(play(full, press, 0.05).events).toEqual(["threw"]);
    expect(play(holding, { ...NO_INPUT, shield: true }, 0.1).world.leo.shield).toBe(false);
  });

  it("is brought back by the dog", () => {
    const { world } = roll(play(holding, press, 0.05).world, 6);
    expect(world.ball!.thrown).not.toBeNull();
    const fetched = dogTakesBall(world, { x: 5, z: 1.5 });
    expect(fetched.ball).toMatchObject({ state: "fetched", x: 5 });
    const events: string[] = [];
    const back = dogBringsBall(fetched, { x: 1.2, z: 1.5 }, (e) => events.push(e.type));
    expect(back.ball).toMatchObject({ state: "resting", x: 1.2, thrown: null });
    expect(events).toEqual(["ballFetched"]);
    expect(dogTakesBall(holding, { x: 5, z: 1.5 })).toBe(holding);
  });

  it("goes back to its spot when nobody brings it, and when Leo leaves", () => {
    const flying = play(holding, press, 0.05).world;
    expect(roll(flying, 15).world.ball).toMatchObject({ x: 1, z: 1.5, state: "resting", thrown: null });
    expect(createWorld3d("bakery").ball).toBeNull();
  });

  it("always ends where Leo can pick it up, thrown from anywhere in his room", () => {
    const { map } = getPlace("home");
    for (let x = 1.5; x < 13; x += 1)
      for (let z = 1.5; z < 10; z += 1) {
        if (!fits(map, x, z, LEO_RADIUS)) continue;
        for (let face = 0; face < 6.28; face += 0.7) {
          const world = createWorld3d("home", { x, z, face });
          const held = { ...world, ball: { ...world.ball!, state: "held" as const } };
          const { ball } = roll(play(held, { ...NO_INPUT, swing: true }, 0.05).world, 8).world;
          expect(ball!.state, `${x},${z} ${face}`).toBe("resting");
          expect(isOpen(map, squareAt(map, ball!.x, ball!.z)), `${x},${z} ${face}`).toBe(true);
        }
      }
  });
});
