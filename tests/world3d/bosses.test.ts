import { describe, expect, it } from "vitest";
import { bossOf, createWorld3d, goTo, NO_INPUT, stepWorld3d, type Foe, type World3dEvent, type World3dState } from "../../src/world3d/rules";
import { LOST_SECONDS } from "../../src/world3d/rules/again";
import { FOES } from "../../src/world3d/rules/foes/kinds";
import { spawnBoss } from "../../src/world3d/rules/foes/spawn";
import { MAX_HALVES } from "../../src/world3d/rules/hearts";
import { BOSS_SECONDS, REFILL_SECONDS } from "../../src/world3d/rules/here";
import { fits, isOpen, squareAt } from "../../src/world3d/rules/map";
import { seededRng } from "../../src/world3d/rules/noise";
import { getPlace } from "../../src/world3d/rules/places";
import { drawnPlace, fieldWith, OPEN, playFor } from "./helpers";

const deeds = (events: readonly World3dEvent[]) => events.flatMap((e) => (e.type === "foeDid" ? [e.did] : []));

describe("Dokka", () => {
  const dokka = (more: Partial<Foe> = {}) => ({ kind: "dokka", x: 14.5, z: 6.5, left: 0, cool: 0, ...more }) as const;
  const meet = (more?: Partial<Foe>, rows = OPEN) => fieldWith([dokka(more)], {}, rows);

  it("is announced the first time one is near, until new monsters come", () => {
    const far = fieldWith([dokka({ x: 18.5, cool: 99 })]);
    expect(playFor(far, {}, 0.1).types).toEqual([]);
    const { state, types } = playFor(meet({ cool: 99 }), {}, 0.5);
    expect(types).toEqual(["foeMet"]);
    expect(playFor(state, {}, 0.5).types).toEqual([]);
  });

  it("shakes its horns, charges where Leo was, and rests", () => {
    const { state, events } = playFor(meet(), {}, 0.1);
    expect(deeds(events)).toEqual(["winds"]);
    expect(state.here.foes[0]).toMatchObject({ mood: "wind", x: 14.5 });
    const aside = { ...state, leo: { ...state.leo, z: 9.5 } };
    const charging = playFor(aside, {}, 1.2);
    expect(deeds(charging.events)).toEqual(["charges"]);
    expect(charging.state.here.foes[0].z).toBeCloseTo(6.5);
    expect(charging.state.here.foes[0].x).toBeLessThan(12);
    const after = playFor(charging.state, {}, 0.6).state;
    expect(after.here.foes[0].mood).toBe("rest");
    expect(playFor(after, {}, 0.8).state.here.foes[0].mood).toBe("walk");
  });

  it("goes about as far as it should in a charge", () => {
    const { state } = playFor(meet({ mood: "charge", left: 0.85, heading: Math.PI / 2, x: 12 }), {}, 1.5);
    expect(state.here.foes[0].x - 12).toBeCloseTo(5.2 * 0.85, 0);
  });

  it("stops when it runs into a tree", () => {
    const rows = OPEN.map((r) => `${r.slice(0, 17)}#${r.slice(18)}`);
    const { state, events } = playFor(meet({ mood: "charge", left: 0.85, heading: Math.PI / 2 }, rows), {}, 0.6);
    expect(deeds(events)).toEqual(["bonks"]);
    expect(state.here.foes[0].mood).toBe("rest");
  });

  it("is stopped by the shield, and by the sword", () => {
    const charge = meet({ mood: "charge", left: 0.85, heading: -Math.PI / 2, x: 12.6 });
    const blocked = playFor(charge, { shield: true }, 0.4);
    expect(blocked.types).toContain("clang");
    expect(blocked.state.here.foes[0].mood).toBe("rest");
    expect(blocked.state.leo.halves).toBe(MAX_HALVES);
    expect(playFor(charge, { swing: true }, 0.3).state.here.foes[0].mood).toBe("rest");
    expect(playFor(charge, {}, 0.4).types).toContain("hurt");
  });

  it("takes four hits", () => {
    expect(FOES.dokka.hits).toBe(4);
  });
});

describe("the Slime King", () => {
  /** Him at a spot, in a mood that ends at once. */
  const king = (more: Partial<Foe> = {}, leo: Partial<World3dState["leo"]> = {}) => {
    const world = fieldWith([{ kind: "slimeKing", x: 14.5, z: 6.5, mood: "walk", left: 0, height: 0, ...more }], leo);
    return { ...world, here: { ...world.here, stage: "boss", met: ["slimeKing"] } } as World3dState;
  };

  it("lands a few squares from Leo, never in water or in a tree", () => {
    const forest = getPlace("forest");
    const rng = seededRng(4);
    const { map } = forest;
    const open = map.ground.flatMap((_, i) => (isOpen(map, i) ? [i] : [])).filter((_, i) => i % 29 === 0);
    for (const square of open) {
      const leo = { x: (square % map.width) + 0.5, z: Math.floor(square / map.width) + 0.5, face: 0 };
      const boss = bossOf(spawnBoss(createWorld3d("forest", leo), "slimeKing", rng))!;
      expect(fits(map, boss.x, boss.z, FOES.slimeKing.radius)).toBe(true);
      expect(Math.hypot(boss.x - leo.x, boss.z - leo.z)).toBeGreaterThanOrEqual(4);
    }
  });

  it("falls from the sky, and nothing can hit him until he is down", () => {
    const { state, events } = playFor(king({ mood: "enter", left: 1.2, height: 7, x: 12 }), { swing: true }, 1);
    expect(deeds(events)).toEqual(["lands"]);
    expect(bossOf(state)!.hits).toBe(16);
    expect(state.leo.halves).toBe(MAX_HALVES);
  });

  it("spits three blobs, the middle one at Leo", () => {
    const spat = playFor(king(), {}, 0.7);
    expect(deeds(spat.events)).toEqual(["spits"]);
    expect(spat.state.here.blobs).toHaveLength(3);
    const { state, types } = playFor(spat.state, {}, 1.2);
    expect(types.filter((t) => t === "splat")).toHaveLength(3);
    expect(types.filter((t) => t === "hurt")).toHaveLength(1);
    expect(state.leo.halves).toBe(MAX_HALVES - 1);
    expect(state.here.blobs).toEqual([]);
  });

  it("can't spit through the shield, or hit him behind it from the front", () => {
    const { state, types } = playFor(king(), { shield: true }, 1.9);
    expect(types).toContain("clang");
    expect(types).not.toContain("hurt");
    expect(state.leo.halves).toBe(MAX_HALVES);
    const turned = playFor(king({}, { face: -Math.PI / 2 }), { shield: true }, 1.9);
    expect(turned.types).toContain("hurt");
  });

  it("jumps every third attack", () => {
    const { events } = playFor(king({}, { safe: 99 }), {}, 20);
    expect(deeds(events).filter((d) => d !== "lands").slice(0, 6)).toEqual(["spits", "spits", "jumps", "spits", "spits", "jumps"]);
  });

  it("spits twice in a row below half health", () => {
    const spits = (hits: number) => deeds(playFor(king({ hits }), {}, 1.5).events).length;
    expect([spits(16), spits(8), spits(7), spits(1)]).toEqual([1, 1, 2, 2]);
  });

  describe("when he lands from a jump", () => {
    const land = (x: number, height = 0) =>
      playFor(king({ mood: "hop", height: 0.02, rise: -3, attacks: 3, x }, { height, rise: height ? 1 : 0 }), {}, 1 / 60).types;

    it("hurts Leo near him", () => {
      expect(land(12.5)).toEqual(["foeDid", "hurt"]);
    });

    it("doesn't hurt him in the air, or further away", () => {
      expect(land(12.5, 0.6)).toEqual(["foeDid"]);
      expect(land(12.9)).toEqual(["foeDid"]);
    });

    it("comes down beside him, not on him", () => {
      const { state, events } = playFor(king({ attacks: 2, x: 12.6 }, { safe: 9 }), {}, 1);
      expect(deeds(events)).toEqual(["jumps", "lands"]);
      expect(Math.hypot(bossOf(state)!.x - state.leo.x, bossOf(state)!.z - state.leo.z)).toBeGreaterThan(1.2);
    });
  });

  it("is out of the sword's reach high in a jump", () => {
    expect(playFor(king({ mood: "hop", height: 1.4, rise: 1, x: 12.5 }), { swing: true }, 0.1).types).toEqual(["swung"]);
  });
});

describe("the boss fight", () => {
  const plan = { groups: [{ kind: "slime", count: 1, away: 3 }], boss: "slimeKing" } as const;
  const start = createWorld3d(drawnPlace(OPEN, { foes: plan }));
  const spawned = playFor(start, {}, 0.05).state;
  const onlyKing = (world: World3dState) => playFor({ ...world, here: { ...world.here, foes: [] } }, {}, BOSS_SECONDS + 0.1);
  const arrived = onlyKing(spawned);
  const kingWith = (hits: number, near: boolean): World3dState => {
    const { state } = arrived;
    const { leo } = state;
    const foes = state.here.foes.map((f) => ({ ...f, hits, mood: "walk" as const, left: 9, height: 0, ...(near ? { x: leo.x + 1.5, z: leo.z } : {}) }));
    return { ...state, leo: { ...leo, face: Math.PI / 2 }, here: { ...state.here, foes } };
  };

  it("starts when the others are beaten", () => {
    expect(bossOf(spawned)).toBeNull();
    expect(arrived.events).toContainEqual({ type: "bossArrived", kind: "slimeKing", again: false });
    expect(arrived.types).not.toContain("cleared");
    expect(bossOf(arrived.state)!.hits).toBe(16);
  });

  it("won: he leaves gems and hearts, and the others come back later", () => {
    const won = playFor(kingWith(1, true), { swing: true }, 0.1);
    expect(won.types).toEqual(["swung", "foeHit", "bossBeaten"]);
    expect(won.state.here).toMatchObject({ foes: [], blobs: [], stage: "empty" });
    expect(won.state.here.drops).toHaveLength(6);
    const later = playFor(won.state, {}, REFILL_SECONDS).state;
    expect(later.here.foes.map((f) => f.kind)).toEqual(["slime"]);
    expect(onlyKing(later).events).toContainEqual({ type: "bossArrived", kind: "slimeKing", again: false });
  });

  it("lost: it starts again at him, with all his health", () => {
    const fight = kingWith(3, true);
    const lost = playFor({ ...fight, leo: { ...fight.leo, halves: 1 }, here: { ...fight.here, foes: fight.here.foes.map((f) => ({ ...f, x: f.x - 0.8 })) } }, {}, 0.1);
    expect(lost.types).toContain("lost");
    const again = playFor(playFor(lost.state, {}, LOST_SECONDS).state, { swing: true }, BOSS_SECONDS + 0.2);
    expect(again.events).toContainEqual({ type: "bossArrived", kind: "slimeKing", again: true });
    expect(again.state.here.foes.map((f) => [f.kind, f.hits])).toEqual([["slimeKing", 16]]);
    expect(again.state.leo.halves).toBe(MAX_HALVES);
  });

  it("left and come back to: it starts again too", () => {
    const at = { x: 7, z: 9, face: 0 };
    const back = goTo(goTo(kingWith(3, false), "home", at), "forest", at);
    const { state, events } = playFor(back, {}, BOSS_SECONDS + 0.2);
    expect(events).toContainEqual({ type: "bossArrived", kind: "slimeKing", again: true });
    expect(bossOf(state)!.hits).toBe(16);
  });
});

describe("a boss in the real forest", () => {
  it("never walks or jumps into water or a tree", () => {
    const rng = seededRng(8);
    let world = spawnBoss(createWorld3d("forest", { x: 40.5, z: 14.5, face: 0 }), "slimeKing", rng);
    world = { ...world, here: { ...world.here, stage: "boss", fresh: false } };
    const { map } = world.place;
    for (let i = 0; i < 60 * 60; i++) {
      // Leo runs round and round, and nothing hurts him.
      const input = { ...NO_INPUT, x: Math.sin(i / 90), z: Math.cos(i / 90) };
      world = stepWorld3d({ ...world, leo: { ...world.leo, safe: 9 } }, input, 1 / 60, rng).state;
      const boss = bossOf(world)!;
      expect(isOpen(map, squareAt(map, boss.x, boss.z))).toBe(true);
    }
  });
});
