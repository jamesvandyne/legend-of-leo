import { describe, expect, it } from "vitest";
import { fact, paddleNumbers, wheelsFor } from "../../src/content/mill";
import { bossOf, createWorld3d, goTo, type Foe, type World3dEvent, type World3dState } from "../../src/world3d/rules";
import { LOST_SECONDS } from "../../src/world3d/rules/again";
import { BITE_SECONDS, biteLeo, READY_SECONDS, SHOWN_SECONDS } from "../../src/world3d/rules/bite";
import { FOES } from "../../src/world3d/rules/foes/kinds";
import { spawnBoss } from "../../src/world3d/rules/foes/spawn";
import { MAX_HALVES } from "../../src/world3d/rules/hearts";
import { BOSS_SECONDS, REFILL_SECONDS } from "../../src/world3d/rules/here";
import { fits } from "../../src/world3d/rules/map";
import { seededRng } from "../../src/world3d/rules/noise";
import { cuesFor3d, tuneFor } from "../../src/world3d/sound";
import { fieldWith, playFor } from "./helpers";

const deeds = (events: readonly World3dEvent[]) => events.flatMap((e) => (e.type === "foeDid" ? [e.did] : []));

/** The cobra to Leo's east, in the desert's fight. */
const fight = (foe: Partial<Foe> = {}, leo: Partial<World3dState["leo"]> = {}): World3dState => {
  const world = fieldWith([{ kind: "cobra", x: 13.5, z: 6.5, face: -Math.PI / 2, mood: "walk", left: 0, height: 0, ...foe }], leo);
  const place = { ...world.place, id: "desert", foes: { groups: [{ kind: "scorpion", count: 1, away: 3 }], boss: "cobra" } } as const;
  return { ...world, place, here: { ...world.here, stage: "boss", met: ["cobra"] } };
};
/** Just after a bite has landed. */
const bitten = (world = fight()) => {
  let state = world;
  for (let i = 0; i < 90 && !state.bite; i++) state = playFor(state, {}, 1 / 60).state;
  expect(state.bite).not.toBeNull();
  return state;
};
const rightAt = ({ bite }: World3dState) => bite!.choices.indexOf(bite!.answer);
const answerWith = (world: World3dState, answer: number) => playFor(playFor(world, {}, READY_SECONDS).state, { answer }, 0.05);

describe("the King Cobra", () => {
  it("rises out of the sand, and can't be hit until he is up", () => {
    const start = fight({ mood: "enter", left: 1.8, height: -3, x: 12.5 }, { face: Math.PI / 2 });
    const rising = playFor(start, { swing: true }, 1, seededRng(2));
    expect(deeds(rising.events).length).toBeGreaterThan(10);
    expect(new Set(deeds(rising.events))).toEqual(new Set(["digs"]));
    expect(bossOf(rising.state)).toMatchObject({ hits: 18, mood: "enter" });
    const up = playFor(rising.state, {}, 1).state;
    expect(bossOf(up)).toMatchObject({ mood: "walk", height: 0 });
    expect(playFor({ ...up, leo: { ...up.leo, x: bossOf(up)!.x - 2, face: Math.PI / 2 } }, { swing: true }, 0.1).types).toContain("foeHit");
  });

  it("sways, rears back with a hiss, and bites", () => {
    const { events, types } = playFor(fight(), {}, 1.2);
    expect(deeds(events)).toEqual(["hisses", "strikes"]);
    expect(types.slice(-1)).toEqual(["asked"]);
    const half = (hits: number) => bossOf(playFor(fight({ hits }), {}, 1 / 60).state)!.left;
    expect([half(18), half(9), half(8)]).toEqual([0.85, 0.85, 0.6]);
  });

  it("does no harm with his body", () => {
    expect(playFor(fight({ x: 10.8, left: 99 }), {}, 1).types).toEqual([]);
  });

  it("misses Leo when he gets out of the way, and draws back", () => {
    const { state } = playFor(fight(), {}, 0.8);
    expect(bossOf(state)!.mood).toBe("rear");
    const { state: after, types } = playFor({ ...state, leo: { ...state.leo, z: 11.5 } }, {}, 0.6);
    expect(types).not.toContain("asked");
    expect(bossOf(after)!.mood).toBe("back");
  });

  it("doesn't come nearer than he likes", () => {
    for (const x of [11.2, 17.5]) {
      const { state } = playFor(fight({ x, left: 99 }), {}, 6);
      expect(Math.abs(bossOf(state)!.x - state.leo.x)).toBeGreaterThan(2.3);
      expect(Math.abs(bossOf(state)!.x - state.leo.x)).toBeLessThan(3.7);
    }
  });

  it("comes up where there is room for him to move", () => {
    const rng = seededRng(5);
    for (const [x, z] of [[8.5, 24.5], [28, 36], [31.5, 17.5], [50.5, 40.5], [58.5, 4.5]]) {
      const world = spawnBoss(createWorld3d("desert", { x, z, face: 0 }), "cobra", rng);
      const { x: cx, z: cz } = bossOf(world)!;
      expect(fits(world.place.map, cx, cz, FOES.cobra.radius)).toBe(true);
      expect(Math.hypot(cx - x, cz - z)).toBeGreaterThanOrEqual(4);
    }
  });
});

describe("his bite's question", () => {
  it("stops everything else", () => {
    const start = bitten({ ...fight(), snackWait: 3 });
    const { state, types } = playFor(start, { x: 1, z: 1, jump: true, swing: true, grab: true, shield: true }, 5);
    expect(types).toEqual([]);
    const { bite: before, ...rest } = start;
    const { bite: after, ...restAfter } = state;
    expect(restAfter).toEqual(rest);
    expect(after!.time - before!.time).toBeCloseTo(5);
  });

  it("answered right: blocked, and he is dizzy", () => {
    const start = bitten();
    const { state, events } = answerWith(start, rightAt(start));
    expect(events).toEqual([{ type: "answered", right: true }]);
    const after = playFor(state, {}, SHOWN_SECONDS.right);
    expect(after.events).toContainEqual({ type: "biteOver", fact: start.bite!.fact, end: "blocked" });
    expect(after.state.leo).toMatchObject({ halves: MAX_HALVES, busy: null });
    expect(bossOf(after.state)!.mood).toBe("dizzy");
    expect(bossOf(playFor(after.state, {}, 0.5).state)!.x).toBeGreaterThan(bossOf(start)!.x + 0.2);
  });

  it("answered wrong: the answer shows, and it costs a whole heart", () => {
    const start = bitten();
    const { state, events } = answerWith(start, (rightAt(start) + 1) % 4);
    expect(events).toEqual([{ type: "answered", right: false }]);
    const showing = playFor(state, { answer: rightAt(start) }, SHOWN_SECONDS.wrong - 0.2);
    expect(showing.types).toEqual([]);
    expect(showing.state.leo.halves).toBe(MAX_HALVES);
    const after = playFor(showing.state, {}, 0.3);
    expect(after.events).toContainEqual({ type: "biteOver", fact: start.bite!.fact, end: "wrong" });
    expect(after.types).toContain("hurt");
    expect(after.state.leo).toMatchObject({ halves: MAX_HALVES - 2, busy: null });
    expect(after.state.bite).toBeNull();
  });

  it("not answered in time: the same", () => {
    const { state, events } = playFor(bitten(), {}, BITE_SECONDS + 0.1);
    expect(events).toEqual([{ type: "answered", right: false }]);
    const after = playFor(state, {}, SHOWN_SECONDS.wrong);
    expect(after.events).toContainEqual(expect.objectContaining({ type: "biteOver", end: "late" }));
    expect(after.state.leo.halves).toBe(MAX_HALVES - 2);
  });

  it("doesn't take a press from the fight for an answer", () => {
    const start = bitten();
    const { state, types } = playFor(start, { answer: rightAt(start) }, READY_SECONDS / 2);
    expect(types).toEqual([]);
    expect(state.bite!.picked).toBeNull();
  });

  it.each([[[1]], [[2]], [[3, 1]], [[4]], [[6]]])("asks every fact of grades %o before one again", (grades) => {
    const facts = wheelsFor(grades).flatMap((w) => paddleNumbers(w).map((n) => fact(w, n)));
    const questions = new Set(facts.map((f) => f.question));
    const rng = seededRng(9);
    let world: World3dState = { ...fight(), player: { grades, calm: false } };
    const ask = () => {
      world = biteLeo(world, bossOf(world)!, () => {}, rng);
      return world.bite!;
    };
    const asked = facts.map(ask);
    expect(new Set(asked.map((b) => b.question))).toEqual(questions);
    for (const b of asked) {
      expect(new Set(b.choices).size).toBe(4);
      expect(b.choices).toContain(b.answer);
      expect(b.fact).toBe(facts.find((f) => f.question === b.question)!.ask + " " + facts.find((f) => f.question === b.question)!.makes);
    }
    expect(ask().question).not.toBe(asked[asked.length - 1].question);
  });
});

describe("the fight with him", () => {
  const riding = (world: World3dState): World3dState => ({
    ...world,
    leo: { ...world.leo, mount: 50 },
    place: { ...world.place, camels: { camels: [], from: { x: 1, z: 1 }, to: { x: 5, z: 5 } } },
    here: { ...world.here, camels: [{ id: 50, fur: "#c9a06a", x: world.leo.x, z: world.leo.z, face: 0, to: world.leo, next: world.leo, wait: 1, walking: false, stride: 0 }] },
  });

  it("is lost to a wrong answer with one heart left, and starts again at him", () => {
    for (const world of [fight({ hits: 5 }, { halves: 2 }), riding(fight({ hits: 5 }, { halves: 2 }))]) {
      const start = bitten(world);
      expect(tuneFor(start)).toEqual({ track: "cobra3d" });
      const lost = playFor(answerWith(start, (rightAt(start) + 1) % 4).state, {}, SHOWN_SECONDS.wrong + 0.1);
      expect(lost.types).toContain("lost");
      expect(tuneFor(lost.state).track).toBe("desert3d");
      const again = playFor(playFor(lost.state, {}, LOST_SECONDS).state, { swing: true }, BOSS_SECONDS + 0.2);
      expect(again.events).toContainEqual({ type: "bossArrived", kind: "cobra", again: true });
      expect(bossOf(again.state)!.hits).toBe(18);
      expect(again.state.leo).toMatchObject({ halves: MAX_HALVES, mount: null, busy: null });
      expect(again.state.sophie).toMatchObject({ task: null, height: 0 });
    }
  });

  it("is won with the last hit, and the desert's tune comes back", () => {
    for (const world of [fight({ hits: 1, x: 12.5, left: 9 }), riding(fight({ hits: 1, x: 12.5, left: 9 }))]) {
      const { state, types, events } = playFor(world, { swing: true }, 0.1);
      expect(types).toEqual(["swung", "foeHit", "bossBeaten"]);
      expect(cuesFor3d(events).map((c) => c.name)).toContain("bossBeaten");
      expect(state.here.drops).toHaveLength(6);
      expect(tuneFor(state)).toEqual({ track: "desert3d", battle: "battle3d", danger: 0 });
      expect(playFor(state, {}, REFILL_SECONDS).state.here.foes.map((f) => f.kind)).toEqual(["scorpion"]);
    }
  });

  it("left half-way starts again too, with no question up", () => {
    const gone = goTo(bitten(), "town", { x: 20.5, z: 23.5, face: 0 });
    expect(gone.bite).toBeNull();
    expect(tuneFor(gone).track).toBe("town3d");
    const { state, events } = playFor(goTo(gone, "desert", { x: 10, z: 6, face: 0 }), {}, BOSS_SECONDS + 0.2);
    expect(events).toContainEqual({ type: "bossArrived", kind: "cobra", again: true });
    expect(bossOf(state)!.hits).toBe(18);
  });
});

describe("the desert's other monsters", () => {
  it("are ten, not in the Camel Park", () => {
    for (let seed = 0; seed < 20; seed++) {
      const { here, place } = playFor(createWorld3d("desert"), {}, 0.02, seededRng(seed)).state;
      const count = (kind: Foe["kind"]) => here.foes.filter((f) => f.kind === kind).length;
      expect([count("scorpion"), count("cactling"), count("sandSlime"), here.foes.length]).toEqual([4, 3, 3, 10]);
      for (const f of here.foes) expect(place.map.ground[Math.floor(f.z) * place.map.width + Math.floor(f.x)]).not.toBe("grass");
    }
  });

  it("are fast or slow", () => {
    const gone = (kind: Foe["kind"]) => 15.5 - playFor(fieldWith([{ kind, x: 15.5, z: 6.5 }]), {}, 1).state.here.foes[0].x;
    expect(gone("scorpion")).toBeCloseTo(2.4, 1);
    expect(gone("cactling")).toBeCloseTo(1.4, 1);
    expect([FOES.scorpion.hits, FOES.cactling.hits, FOES.sandSlime.hits]).toEqual([2, 3, 2]);
  });
});
