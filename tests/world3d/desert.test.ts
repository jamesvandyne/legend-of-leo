import { describe, expect, it } from "vitest";
import { createWorld3d, goTo, stationNear, type Place, type World3dState } from "../../src/world3d/rules";
import { LOST_SECONDS } from "../../src/world3d/rules/again";
import { CAMEL_SPEED } from "../../src/world3d/rules/camels";
import { MAX_HALVES } from "../../src/world3d/rules/hearts";
import { fits, isOpen, mapFromText, squareAt } from "../../src/world3d/rules/map";
import { seededRng } from "../../src/world3d/rules/noise";
import { GATE, PARK, desertPlan } from "../../src/world3d/rules/places/desert";
import { LEO_RADIUS } from "../../src/world3d/rules/walk";
import { drawnPlace, playFor } from "./helpers";

const FIELD = ["....................", "....................", "L...................", "....................", "...................."];

/** A field from a drawing, where c is a cactus. */
const sand = (rows: readonly string[], more: Partial<Place> = {}): Place => ({
  ...drawnPlace(rows, more),
  map: mapFromText(rows, { c: { thing: "cactus" }, "~": { ground: "water" }, x: { thing: "solid" } }, "sand"),
});

const leoAt = (world: World3dState, leo: Partial<World3dState["leo"]>): World3dState => ({ ...world, leo: { ...world.leo, ...leo } });

describe("a cactus", () => {
  const rows = [".........", "L...c....", "........."];
  const field = createWorld3d(sand(rows), { x: 2.5, z: 1.5, face: Math.PI / 2 });

  it("takes half a heart, once a bump, and bounces Leo back", () => {
    const { state, types } = playFor(field, { x: 1 }, 0.3);
    expect(types).toEqual(["pricked", "hurt"]);
    expect(state.leo.halves).toBe(MAX_HALVES - 1);
    const back = playFor(state, {}, 0.4).state;
    expect(back.leo.x).toBeLessThan(3.2);
    // Holding on against it isn't another bump until a while later.
    expect(playFor(state, { x: 1 }, 1).types).toEqual([]);
    expect(playFor(state, { x: 1 }, 2).types).toEqual(["pricked", "hurt"]);
  });

  it("does nothing to him standing beside it, or walking past", () => {
    expect(playFor(leoAt(field, { x: 3.65 }), {}, 1).types).toEqual([]);
    const wide = createWorld3d(sand([".........", ".........", "L........", "....c...."]), { x: 2.5, z: 2.2, face: 0 });
    expect(playFor(wide, { x: 1 }, 1).types).toEqual([]);
  });

  it("bounces him even just after he was hurt, without another half heart", () => {
    const { state, types } = playFor(leoAt(field, { x: 3.4, safe: 1 }), { x: 1 }, 0.3);
    expect(types).toEqual(["pricked"]);
    expect(state.leo.halves).toBe(MAX_HALVES);
  });

  it("can take his last heart, and he tries again as anywhere", () => {
    const { state, types } = playFor(leoAt(field, { halves: 1 }), { x: 1 }, 0.5);
    expect(types).toEqual(["pricked", "hurt", "lost"]);
    const again = playFor(playFor(state, {}, LOST_SECONDS).state, { swing: true }, 0.1);
    expect(again.types).toEqual(["again"]);
    expect(again.state).toMatchObject({ lost: false, leo: { halves: MAX_HALVES } });
  });
});

describe("the camels", () => {
  const park = { camels: [{ x: 3.5, z: 2.5, fur: "#c9a06a" }], from: { x: 2, z: 2 }, to: { x: 5, z: 3 } };
  const beside = (rows = FIELD, at = { x: 2.6, z: 2.5 }) => playFor(createWorld3d(sand(rows, { camels: park }), { ...at, face: 0 }), {}, 0.05).state;
  const ride = (rows?: string[]) => playFor(beside(rows), { grab: true }, 0.05);

  it("are offered to Leo near one, and carry him and Sophie", () => {
    expect(stationNear(beside())?.use).toMatchObject({ type: "mount" });
    expect(stationNear(leoAt(beside(), { x: 8 }))).toBeNull();
    const { state, types } = ride();
    expect(types).toEqual(["mounted"]);
    expect(state.leo).toMatchObject({ x: 3.5, z: 2.5, mount: state.here.camels[0].id });
    expect(state.sophie).toMatchObject({ there: true, height: 1.3 });
    const gone = playFor(state, { x: 1 }, 2).state;
    expect(gone.leo.x).toBeCloseTo(3.5 + 2 * CAMEL_SPEED.walk, 0);
    expect(gone.here.camels[0]).toMatchObject({ x: gone.leo.x, z: gone.leo.z, walking: true });
    expect(gone.sophie.x).toBeCloseTo(gone.leo.x - 0.42);
    expect(gone.sophie.height).toBe(1.3);
  });

  it("let him use his sword and shield, but not jump", () => {
    const { state } = ride();
    expect(playFor(state, { jump: true }, 0.2).types).toEqual([]);
    expect(playFor(state, { swing: true }, 0.1).types).toEqual(["swung"]);
    const behind = playFor(state, { shield: true, x: 1 }, 1).state;
    expect(behind.leo.shield).toBe(true);
    expect(behind.leo.x).toBeCloseTo(3.5 + CAMEL_SPEED.shield, 0);
  });

  it("don't go into water, or through a fence", () => {
    for (const mark of ["~", "x"]) {
      const { state } = ride(FIELD.map((r) => `${r.slice(0, 7)}${mark}${r.slice(8)}`));
      const { state: stopped, types } = playFor(state, { x: 1 }, 3);
      expect(stopped.leo.x).toBeLessThan(7 - LEO_RADIUS + 0.01);
      expect(stopped.leo.swim).toBe(0);
      expect(types).not.toContain("swam");
    }
  });

  it("are pricked by a cactus like Leo, who stays on", () => {
    const { state } = ride(FIELD.map((r, z) => (z === 2 ? `${r.slice(0, 7)}c${r.slice(8)}` : r)));
    const { state: after, types } = playFor(state, { x: 1 }, 1);
    expect(types).toEqual(["pricked", "hurt"]);
    expect(after.leo.mount).not.toBeNull();
  });

  it("let him off beside them, on open ground", () => {
    // Facing east, his right is to the south, where there is water.
    const riding = playFor(ride().state, { x: 1 }, 1).state;
    const { map } = riding.place;
    const pond = { ...map, ground: map.ground.map((g, i) => (Math.floor(i / map.width) >= 3 ? ("water" as const) : g)) };
    for (const [world, z] of [[riding, 1.4], [{ ...riding, place: { ...riding.place, map: pond } }, 1.4]] as const) {
      const { state, types } = playFor(world, { grab: true }, 0.02);
      expect(types).toEqual(["dismounted"]);
      expect(state.leo).toMatchObject({ mount: null, height: 0 });
      expect(Math.abs(state.leo.z - 2.5)).toBeCloseTo(2.5 - z);
      expect(fits(state.place.map, state.leo.x, state.leo.z, LEO_RADIUS)).toBe(true);
      const down = playFor(state, {}, 1).state;
      expect(down.sophie).toMatchObject({ task: null, height: 0 });
    }
    const boxedIn = leoAt({ ...riding, place: { ...riding.place, map: { ...map, ground: map.ground.map((g, i) => (i === squareAt(map, riding.leo.x, riding.leo.z) ? g : "water")) } } }, { x: Math.floor(riding.leo.x) + 0.5 });
    expect(playFor(boxedIn, { grab: true }, 0.02).state.leo).toMatchObject({ x: boxedIn.leo.x, z: boxedIn.leo.z, mount: null });
  });

  it("are left behind when he loses or goes somewhere else", () => {
    const riding = ride().state;
    const lost = playFor(leoAt({ ...riding, lost: true, lostFor: LOST_SECONDS }, { x: 9, halves: 0 }), { swing: true }, 0.1).state;
    expect(lost.leo).toMatchObject({ mount: null, x: 0.5, halves: MAX_HALVES });
    expect(playFor(lost, {}, 0.5).state.sophie).toMatchObject({ task: null, height: 0 });
    const gone = goTo(riding, "home", { x: 7, z: 9, face: 0 });
    expect(gone.leo.mount).toBeNull();
    expect(gone.sophie).toMatchObject({ task: null, height: 0 });
  });
});

describe("Sunny Dunes", () => {
  const { map, cacti } = desertPlan();
  const start = playFor(createWorld3d("desert"), {}, 0.05).state;

  it("has all three kinds of cactus, each on its own square", () => {
    expect(new Set(cacti.map((c) => c.kind)).size).toBe(3);
    expect(cacti.length).toBe(map.things.filter((t) => t === "cactus").length);
  });

  /** On the first camel, just inside the gate. */
  const atGate = () => {
    const camel = start.here.camels[0];
    const at = { x: 28, z: 34.5 };
    return leoAt({ ...start, here: { ...start.here, camels: [{ ...camel, ...at }, start.here.camels[1]] } }, { ...at, mount: camel.id });
  };

  it("lets him ride out through the gate, and only there", () => {
    expect(playFor(atGate(), { z: -1 }, 2).state.leo.z).toBeLessThan(PARK.top - 1);
    const besideGate = leoAt(atGate(), { x: GATE[0] - 2 });
    expect(playFor(besideGate, { z: -1 }, 2).state.leo.z).toBeGreaterThan(PARK.top + 1);
  });

  it("takes him to town by the stone, off the camel, which waits there and then walks home", () => {
    const riding = leoAt({ ...atGate(), exitsOpen: true }, { x: 7, z: 24.5 });
    const { state, types } = playFor(riding, { x: -1 }, 0.6);
    expect(types).toContain("arrived");
    expect(state).toMatchObject({ place: { id: "town" }, leo: { mount: null } });
    let back = goTo(state, "desert", { x: 8.5, z: 24.5, face: 0 });
    expect(back.here.camels[0].x).toBeLessThan(7);
    const rng = seededRng(3);
    back = leoAt(back, { x: 50, z: 40 });
    const inPark = ({ x, z }: { x: number; z: number }) => x > PARK.left && x < PARK.right && z > PARK.top + 1 && z < PARK.bottom;
    let seconds = 0;
    for (; seconds < 90 && !inPark(back.here.camels[0]); seconds++) {
      back = leoAt(playFor(back, {}, 1, rng).state, { halves: MAX_HALVES });
      const { x, z } = back.here.camels[0];
      expect(isOpen(map, squareAt(map, x, z)), `${x}, ${z}`).toBe(true);
    }
    expect(inPark(back.here.camels[0])).toBe(true);
  });

  it("has tumbleweeds that roll east and bump into him once each, except with less motion", () => {
    const weed = { x: 20, z: 24.5, speed: 2, drift: 0, size: 1, age: 0, bumped: false };
    const rolling = { ...leoAt(start, { x: 22, z: 24.5 }), here: { ...start.here, weeds: [weed] } };
    const { state, types } = playFor(rolling, {}, 3);
    expect(types.filter((t) => t === "weedBumped")).toHaveLength(1);
    expect(state.here.weeds[0].x).toBeCloseTo(26);
    const calm = { ...rolling, player: { ...rolling.player, calm: true } };
    expect(playFor(calm, {}, 1).state.here.weeds[0].x).toBe(20);
  });
});
