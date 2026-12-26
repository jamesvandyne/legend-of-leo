import { describe, expect, it } from "vitest";
import { createWorld3d, goTo, steadySpot, type Input, type RideKind, type World3dState } from "../../src/world3d/rules";
import { hintFor } from "../../src/world3d/hints";
import { holdsBall, restingBall } from "../../src/world3d/rules/ball";
import { fits, reachableFrom, squareAt } from "../../src/world3d/rules/map";
import { getPlace } from "../../src/world3d/rules/places";
import { rideStations } from "../../src/world3d/rules/places/playground";
import { LEO_RADIUS } from "../../src/world3d/rules/walk";
import { playFor } from "./helpers";

const town = getPlace("town");
const walkable = reachableFrom(town.map, town.map.start);
const stationOf = (kind: RideKind) => rideStations().find(({ use }) => use.type === "ride" && use.ride === kind)!;
const { slide, swing, seesaw, merry } = { slide: "slide", swing: "swing", seesaw: "seesaw", merry: "merry" } as const;
const KINDS = [slide, swing, seesaw, merry];
const STAY_ON = [swing, seesaw, merry];

const beside = (kind: RideKind): World3dState => {
  const { x, z } = stationOf(kind);
  return createWorld3d("town", { x, z, face: 0 });
};
const press = { grab: true };
const riding = (kind: RideKind, seconds = 4) => playFor(beside(kind), press, seconds).state;
const canWalkFrom = ({ leo }: World3dState) =>
  fits(town.map, leo.x, leo.z, LEO_RADIUS) && walkable.has(squareAt(town.map, leo.x, leo.z)) && leo.height === 0 && leo.busy === null;
/** On her feet and following him. */
const sophieIsFree = ({ sophie, sophieRide }: World3dState) =>
  sophieRide === null && sophie.task === null && sophie.height === 0 && fits(town.map, sophie.x, sophie.z, 0.2);

describe.each(STAY_ON)("the %s", (kind) => {
  it("keeps Leo and Sophie on it until he gets off", () => {
    const { state, types } = playFor(beside(kind), press, 20);
    expect(types).toEqual(["gotOn"]);
    expect(state.leo).toMatchObject({ busy: "riding", walking: false });
    expect(state.sophie).toMatchObject({ there: true, task: { type: "seat", job: "ride" } });
    // They sit apart.
    expect(Math.hypot(state.leo.x - state.sophie.x, state.leo.z - state.sophie.z)).toBeGreaterThan(0.6);
  });

  it.each<Partial<Input>>([{ grab: true }, { jump: true }, { swing: true }, { x: -1 }, { z: 1 }])("lets him off with any press: %o", (input) => {
    const { state, types } = playFor(riding(kind), input, 0.02);
    expect(canWalkFrom(state)).toBe(true);
    // The press does nothing else.
    expect(types).toEqual([]);
    expect(state.ride).toBeNull();
    expect(sophieIsFree(playFor(state, {}, 2).state)).toBe(true);
  });

  it("isn't left by the press that got him on", () => {
    expect(playFor(playFor(beside(kind), press, 0.1).state, press, 0.1).state.ride?.kind).toBe(kind);
  });

  it("isn't left by the stick he walked up with until it is let go", () => {
    const on = playFor(beside(kind), { ...press, x: 1 }, 2).state;
    expect(on.ride?.kind).toBe(kind);
    expect(playFor(playFor(on, {}, 0.1).state, { x: 1 }, 0.1).state.ride).toBeNull();
  });

  it("gives a steady spot to look at", () => {
    const seen = new Set([1, 2, 3, 4].map((t) => JSON.stringify(steadySpot(riding(kind, t)))));
    expect(seen.size).toBe(1);
  });
});

describe("the slide", () => {
  it("takes Leo up and down, and Sophie after him", () => {
    let state = beside(slide);
    let highest = 0;
    let sophieHighest = 0;
    const events: string[] = [];
    for (let i = 0; i < 240; i++) {
      const next = playFor(state, i ? {} : press, 1 / 60);
      state = next.state;
      events.push(...next.types);
      highest = Math.max(highest, state.leo.height);
      if (state.sophieRide) sophieHighest = Math.max(sophieHighest, state.sophie.height);
      // She is never ahead of him.
      if (state.ride && state.sophieRide) expect(state.sophie.x).toBeLessThan(state.leo.x);
    }
    expect(events).toEqual(["gotOn", "whee", "landed"]);
    expect(highest).toBeGreaterThan(1);
    expect(sophieHighest).toBeGreaterThan(1.3);
    expect(canWalkFrom(state)).toBe(true);
    expect(state.leo.x).toBeGreaterThan(38);
    expect(sophieIsFree(state)).toBe(true);
    expect(state.sophie.x).toBeGreaterThan(38);
  });

  it("can't be left half way", () => {
    expect(playFor(riding(slide, 1), { grab: true, x: -1 }, 0.1).state.ride?.kind).toBe(slide);
  });

  it("is finished by Sophie even if Leo gets on something else", () => {
    const down = riding(slide, 1.7);
    expect(down.ride).toBeNull();
    expect(down.sophieRide?.kind).toBe(slide);
    const { x, z } = stationOf(swing);
    const { state } = playFor({ ...down, leo: { ...down.leo, x, z } }, press, 5);
    expect(state.ride?.kind).toBe(swing);
    expect(state.sophieRide?.kind).toBe(swing);
    expect(state.sophie.there).toBe(true);
  });
});

describe("every ride", () => {
  it.each(KINDS)("can be got on from anywhere its station reaches, and left somewhere he can walk (%s)", (kind) => {
    const { x, z, reach } = stationOf(kind);
    let tried = 0;
    for (let dx = -reach; dx <= reach; dx += 0.25)
      for (let dz = -reach; dz <= reach; dz += 0.25) {
        const at = { x: x + dx, z: z + dz, face: 1 };
        if (Math.hypot(dx, dz) > reach || !fits(town.map, at.x, at.z, LEO_RADIUS)) continue;
        tried++;
        const on = playFor(createWorld3d("town", at), press, 1).state;
        expect(on.ride?.kind).toBe(kind);
        expect(canWalkFrom(playFor(on, press, 1).state)).toBe(true);
      }
    expect(tried).toBeGreaterThan(5);
  });

  it.each(KINDS)("is reached by Sophie from anywhere in the park (%s)", (kind) => {
    for (let x = 34.5; x < 49; x += 2)
      for (let z = 11.5; z < 21; z += 2) {
        if (!fits(town.map, x, z, 0.2)) continue;
        let state = beside(kind);
        state = { ...state, sophie: { ...state.sophie, x, z } };
        let got = false;
        for (let i = 0; i < 80 && !got; i++) {
          state = playFor(state, i ? {} : press, 0.1).state;
          got = state.sophieRide?.time != null;
        }
        expect(got, `from ${x}, ${z}`).toBe(true);
      }
  });

  it("says what grab does", () => {
    for (const kind of KINDS) expect(hintFor(beside(kind))).toBe(stationOf(kind).hint);
    for (const kind of STAY_ON) expect(hintFor(riding(kind))).not.toBeNull();
    expect(hintFor(riding(slide, 1))).toBeNull();
  });

  it("is over when he is somewhere else", () => {
    expect(goTo(riding(merry), "home", { x: 7, z: 9, face: 0 })).toMatchObject({ ride: null, sophieRide: null, leo: { busy: null }, sophie: { task: null } });
  });
});

describe("the ball in the park", () => {
  /** The ball lies this far from Leo, who is at a ride. */
  const withBall = (kind: RideKind, dx: number, dz: number) => {
    const world = beside(kind);
    return { ...world, ball: { ...restingBall(town)!, x: world.leo.x + dx, z: world.leo.z + dz } };
  };

  it("is fetched when he throws it", () => {
    const held = playFor(createWorld3d("town", { x: 39, z: 19.5, face: -Math.PI / 2 }), press, 0.1).state;
    expect(holdsBall(held)).toBe(true);
    const { state, types } = playFor(held, press, 12);
    expect(types).toContain("ballFetched");
    expect(state.ball!.state).toBe("resting");
    expect(sophieIsFree(state)).toBe(true);
  });

  it("isn't picked up by the press that gets him off beside it", () => {
    const near = withBall(swing, 0.3, 0.3);
    // He gets on from the station itself, which is nearer.
    const on = playFor(near, press, 2).state;
    expect(on.ride?.kind).toBe(swing);
    const { state, types } = playFor(on, press, 0.5);
    expect(state.ride).toBeNull();
    expect(types).toEqual([]);
    expect(state.ball!.state).toBe("resting");
  });

  it("can be picked up by a ride, if it is nearer", () => {
    const near = withBall(swing, 0, 0);
    expect(playFor(near, press, 0.1).types).toEqual(["ballTaken"]);
  });

  it.each(["flying", "fetched"] as const)("waits while Sophie rides, if it was %s", (ballState) => {
    const start = beside(seesaw);
    const ball = { ...restingBall(town)!, state: ballState, thrown: 1, height: 0, x: 41, z: 19 };
    const running = playFor({ ...start, sophie: { ...start.sophie, x: 40, z: 19 }, ball }, {}, 0.1).state;
    expect(running.sophie.task?.job).toBe("ball");
    const on = playFor(running, press, 4).state;
    expect(on.sophie).toMatchObject({ there: true, task: { job: "ride" } });
    expect(on.ball!.state).toBe("resting");
    const off = playFor(playFor(on, press, 0.1).state, {}, 14).state;
    expect(off.ball).toMatchObject({ state: "resting", thrown: null });
    expect(sophieIsFree(off)).toBe(true);
  });

  it("comes to rest where Leo can get it, thrown from all over the park", () => {
    for (let x = 34.5; x < 49; x += 3)
      for (let z = 12.5; z < 21; z += 2.5) {
        if (!fits(town.map, x, z, LEO_RADIUS)) continue;
        for (let face = 0; face < 6; face += 1.5) {
          const world = createWorld3d("town", { x, z, face });
          const { ball } = playFor({ ...world, ball: { ...restingBall(town)!, state: "held" } }, press, 15).state;
          expect(ball!.state).toBe("resting");
          expect(fits(town.map, ball!.x, ball!.z, 0.01), `${x}, ${z}, ${face}`).toBe(true);
          expect(walkable.has(squareAt(town.map, ball!.x, ball!.z))).toBe(true);
        }
      }
  });
});
