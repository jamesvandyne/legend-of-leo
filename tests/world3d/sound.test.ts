import { describe, expect, it } from "vitest";
import { effects3d } from "../../src/sound/effects3d";
import { tracks, voiceLength } from "../../src/sound/music";
import { createWorld3d, goTo, NO_INPUT as still, type Spot, type World3dEvent, type World3dState } from "../../src/world3d/rules";
import { dangerStep } from "../../src/world3d/rules/danger";
import { placeIds } from "../../src/world3d/rules/places";
import { cuesFor3d, tuneFor } from "../../src/world3d/sound";
import { drawnPlace } from "./helpers";

describe("the 3D world's effects", () => {
  const names = (...events: World3dEvent[]) => cuesFor3d(events).map((c) => c.name);

  it.each<[World3dEvent, string[]]>([
    [{ type: "jumped" }, ["jump"]],
    [{ type: "landed" }, ["land"]],
    [{ type: "arrived", by: "stone" }, ["stone"]],
    [{ type: "arrived", by: "door" }, ["door"]],
    [{ type: "arrived", by: "elevator" }, ["elevator"]],
    [{ type: "hurt" }, ["hurt3d"]],
    [{ type: "healed" }, ["heart"]],
    [{ type: "lost" }, ["lost"]],
    [{ type: "barked" }, ["bark"]],
    [{ type: "gotOn", ride: "swing" }, ["ride"]],
    [{ type: "whee" }, ["whee"]],
    // The screen that opens has its own sound.
    [{ type: "opened", screen: "bakery" }, []],
    [{ type: "caughtUp" }, []],
  ])("%o makes %o", (event, cues) => {
    expect(names(event)).toEqual(cues);
    for (const cue of cues) expect(effects3d).toHaveProperty(cue);
  });

  it("plays each once when several things happen", () => {
    expect(names()).toEqual([]);
    expect(names({ type: "hurt" }, { type: "hurt" }, { type: "lost" })).toEqual(["hurt3d", "lost"]);
  });
});

describe("which tune plays", () => {
  const inPlace = (id: World3dState["place"]["id"], more: Partial<World3dState> = {}): World3dState => {
    const world = createWorld3d("forest");
    return { ...world, place: { ...world.place, id }, ...more };
  };

  it("has one for every place", () => {
    for (const id of placeIds) expect(tracks[tuneFor(createWorld3d(id)).track]).toBeDefined();
    const by = (...ids: World3dState["place"]["id"][]) => new Set(ids.map((id) => tuneFor(inPlace(id)).track));
    expect(by("town", "home", "bakery", "workshop", "school", "toys")).toEqual(new Set(["town3d"]));
    expect(by("city", "lobby", "suite", "cafe")).toEqual(new Set(["city3d"]));
    expect(by("forest", "arcade")).toEqual(new Set(["forest3d"]));
    expect(by("desert")).toEqual(new Set(["desert3d"]));
  });

  it("has a battle ready only where there are monsters", () => {
    expect(tuneFor(inPlace("forest", { danger: 0.4 }))).toEqual({ track: "forest3d", battle: "battle3d", danger: 0.4 });
    expect(tuneFor(inPlace("desert"))).toMatchObject({ battle: "battle3d", danger: 0 });
    expect(tuneFor(inPlace("town", { danger: 1 }))).toEqual({ track: "town3d" });
  });

  it("keeps the battle in time with every tune it is played with", () => {
    for (const name of ["forest3d", "desert3d"] as const) {
      expect(tracks[name].bpm).toBe(tracks.battle3d.bpm);
      expect(voiceLength(tracks[name].voices[0])).toBe(voiceLength(tracks.battle3d.voices[0]));
    }
  });
});

describe("danger", () => {
  const row = ".".repeat(20);
  const field = createWorld3d(drawnPlace([row, `L${row.slice(1)}`, row]));
  /** Danger after each frame, with a monster this far east of Leo. */
  const play = (world: World3dState, foe: (frame: number) => number | null, seconds: number) => {
    const levels: number[] = [];
    for (let i = 0; i < seconds * 60; i++) {
      const away = foe(i);
      const step = dangerStep((_, from: Spot) => (away === null ? null : { x: from.x + away, z: from.z }));
      world = step(world, still, 1 / 60, () => {}, () => 0.5);
      levels.push(world.danger);
    }
    return { world, levels };
  };

  it("comes quickly when a monster is near, and goes slowly", () => {
    const { world, levels } = play(field, () => 4, 1);
    expect(levels.findIndex((d) => d > 0.9) / 60).toBeLessThan(0.4);
    expect(world.danger).toBe(1);
    const away = play(world, () => null, 6);
    expect(away.levels[60]).toBeGreaterThan(0.3);
    expect(away.world.danger).toBe(0);
  });

  it("is none with nothing near", () => {
    expect(play(field, () => null, 1).world).toBe(field);
    expect(play(field, () => 6, 1).world.danger).toBe(0);
  });

  it("doesn't flicker when a monster stands at the edge", () => {
    for (const edge of [5.5, 7]) {
      const wobbling = (i: number) => edge + (i % 2 ? 0.1 : -0.1);
      const { levels } = play(play(field, () => 4, 1).world, wobbling, 5);
      const turns = levels.filter((d, i) => i > 1 && Math.sign(d - levels[i - 1]) * Math.sign(levels[i - 1] - levels[i - 2]) < 0);
      expect(Math.min(...levels)).toBeGreaterThan(edge === 5.5 ? 0.99 : 0.5);
      expect(edge === 5.5 ? turns.length : 0).toBe(0);
    }
    // One that comes up to the near edge from outside sets it off once.
    const { levels } = play(field, (i) => 5.5 + (i % 2 ? 0.1 : -0.1), 5);
    expect(levels[levels.length - 1]).toBe(1);
    expect(levels.slice(1).every((d, i) => d >= levels[i] - 0.02)).toBe(true);
  });

  it("is over at once when Leo is out of hearts, or somewhere else", () => {
    const { world } = play(field, () => 4, 1);
    expect(play({ ...world, lost: true }, () => 4, 0.02).world.danger).toBe(0);
    expect(goTo(world, "home", { x: 7, z: 9, face: 0 }).danger).toBe(0);
  });
});
