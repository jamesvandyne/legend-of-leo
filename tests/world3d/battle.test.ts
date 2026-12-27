import { describe, expect, it } from "vitest";
import { quizKanji } from "../../src/content/readingQuiz";
import { createWorld3d, goTo, type World3dState } from "../../src/world3d/rules";
import { LOST_SECONDS } from "../../src/world3d/rules/again";
import { COMMANDS, damageOf, FIRST_BATTLE, PHASE_SECONDS, READY_SECONDS, startBattle, WILD_FOES, type Command } from "../../src/world3d/rules/battle";
import { FOES } from "../../src/world3d/rules/foes/kinds";
import type { FoeKind } from "../../src/world3d/rules/foes/types";
import { MAX_HALVES } from "../../src/world3d/rules/hearts";
import { seededRng } from "../../src/world3d/rules/noise";
import { getPlace, placeIds } from "../../src/world3d/rules/places";
import { FOE_STANDS } from "../../src/world3d/rules/places/arenas";
import { cuesFor3d, tuneFor } from "../../src/world3d/sound";
import { foeName } from "../../src/world3d/messages";
import { staged } from "../../src/world3d/view/arena";
import { fieldWith, OPEN, playFor } from "./helpers";

const WILD = { kinds: ["slime"], arena: "glade" } as const;
/** A field where battles happen, with these many squares to go. */
const field = (left: number, foes: Parameters<typeof fieldWith>[0] = [{ kind: "slime", x: 20.5, z: 0.5 }], leo: Partial<World3dState["leo"]> = {}): World3dState => {
  const world = fieldWith(foes, { x: 2.5, ...leo });
  return { ...world, place: { ...world.place, wild: WILD, foes: undefined }, prowl: { left, from: { x: world.leo.x, z: world.leo.z } } };
};
const inBattle = (kind: FoeKind = "slime", leo: Partial<World3dState["leo"]> = {}) =>
  playFor(startBattle(field(99, [], leo), kind, () => {}), {}, PHASE_SECONDS.enter! + 0.05).state;
const press = (world: World3dState, answer: number, seconds = 0.05) => {
  const pressed = playFor(playFor(world, {}, READY_SECONDS).state, { answer }, 1 / 60);
  const after = playFor(pressed.state, {}, seconds);
  return { state: after.state, events: [...pressed.events, ...after.events], types: [...pressed.types, ...after.types] };
};
const command = (world: World3dState, c: Command) => press(world, COMMANDS.indexOf(c)).state;
/** Leo's whole turn, until the next one or the end. */
const turn = (world: World3dState, c: "math" | "kanji", right = true) => {
  const asked = command(world, c);
  const at = asked.battle!.question!.right;
  return press(asked, right ? at : (at + 1) % 4, 4);
};

describe("when battles come", () => {
  const walkFar = (world: World3dState) => playFor(world, { x: 1 }, 2);

  it("start after Leo has walked far enough", () => {
    const { state, events } = walkFar(field(5));
    expect(events).toContainEqual({ type: "battleBegan", kind: "slime" });
    expect(state.leo.busy).toBe("battling");
    expect(state.leo.x).toBeGreaterThan(7.4);
    expect(state.leo.x).toBeLessThan(7.7);
    expect(walkFar(field(20)).state.battle).toBeNull();
  });

  it("don't come while he stands still, or walks against something", () => {
    expect(playFor(field(0.1), {}, 5).state.battle).toBeNull();
    expect(playFor(field(5, [], { x: 0.3 }), { x: -1 }, 5).state.battle).toBeNull();
  });

  it("wait while a monster is near, a boss is about, or Leo is busy with something", () => {
    expect(playFor(field(1, [{ kind: "slime", x: 5.5, z: 3.5 }]), { x: 1 }, 1).state.battle).toBeNull();
    const boss = field(1);
    expect(walkFar({ ...boss, here: { ...boss.here, stage: "boss" } }).state.battle).toBeNull();
    expect(playFor(field(1), { x: 1, shield: true }, 2).state.battle).toBeNull();
    const rock = field(1);
    expect(walkFar({ ...rock, leo: { ...rock.leo, carry: { type: "rock" } as never } }).state.battle).toBeNull();
  });

  it("are half as many on a path, and none by a way out or on calm ground", () => {
    const path = field(5);
    const onPath = { ...path, place: { ...path.place, map: { ...path.place.map, ground: path.place.map.ground.map(() => "path" as const) } } };
    expect(playFor(onPath, { x: 1 }, 2).state.battle).toBeNull();
    expect(playFor(onPath, { x: 1 }, 3).state.battle).not.toBeNull();
    const door = field(1);
    const exits = [{ kind: "stone", x: 5.5, z: 4, to: "town", arrive: { x: 1, z: 1, face: 0 } }] as const;
    expect(playFor({ ...door, place: { ...door.place, exits } }, { x: 1 }, 1).state.battle).toBeNull();
    const calm = field(1);
    expect(walkFar({ ...calm, place: { ...calm.place, wild: { ...WILD, notOn: "grass" } } }).state.battle).toBeNull();
  });

  it("only come in the forest and the desert, with monsters that have a name and a weak spot", () => {
    const wild = placeIds.filter((id) => getPlace(id).wild);
    expect(wild).toEqual(["forest", "desert"]);
    for (const id of wild) {
      const { kinds, arena } = getPlace(id).wild!;
      expect(placeIds).toContain(arena);
      for (const kind of kinds) {
        expect(WILD_FOES[kind]).toBeDefined();
        expect(FOES[kind].boss).toBeFalsy();
        expect(foeName(kind)).toBeDefined();
      }
    }
  });

  it("aren't counted from another place", () => {
    const away = goTo(createWorld3d("desert"), "forest", { x: 40, z: 24, face: 0 });
    const { state } = playFor(away, { x: 1 }, 0.1);
    expect(state.prowl.left).toBeGreaterThan(FIRST_BATTLE - 1);
  });
});

describe("a battle", () => {
  it("stops everything else, and waits for Leo as long as he likes", () => {
    const start = inBattle();
    expect(start.battle!.phase).toBe("choose");
    const { state, types } = playFor(start, { x: 1, z: 1, jump: true, swing: true, grab: true, shield: true }, 60);
    expect(types).toEqual([]);
    expect({ ...state, battle: null }).toEqual({ ...start, battle: null });
    const asked = command(start, "math");
    expect(playFor(asked, { swing: true }, 60).types).toEqual([]);
    expect(playFor(asked, {}, 60).state.battle!.phase).toBe("ask");
  });

  it("is won with right answers, sooner with the attack the monster is weak to", () => {
    for (const kind of Object.keys(WILD_FOES) as FoeKind[]) {
      const { hits, weak } = WILD_FOES[kind]!;
      for (const attack of ["math", "kanji"] as const) {
        let world = inBattle(kind);
        let turns = 0;
        const types: string[] = [];
        while (world.battle?.phase === "choose") {
          const next = turn(world, attack);
          world = next.state;
          types.push(...next.types);
          turns++;
        }
        world = playFor(world, {}, PHASE_SECONDS.won!).state;
        expect(turns).toBe(Math.ceil(hits / damageOf(kind, attack)));
        expect(turns < hits).toBe(attack === weak);
        expect(types).toContain("battleWon");
        expect(types).not.toContain("hurt");
        expect(world).toMatchObject({ battle: null, gems: hits });
        expect(world.leo).toMatchObject({ halves: MAX_HALVES, busy: null });
        expect(world.prowl.left).toBeGreaterThanOrEqual(40);
      }
    }
  });

  it("costs half a heart for a wrong answer, once the right one has been shown", () => {
    const asked = command(inBattle(), "kanji");
    const wrong = press(asked, (asked.battle!.question!.right + 1) % 4, 2);
    expect(wrong.types).toEqual(["battleMissed"]);
    expect(wrong.state.battle).toMatchObject({ phase: "miss", hits: 3 });
    const after = playFor(wrong.state, {}, 2);
    expect(after.types).toEqual(["hurt"]);
    expect(after.state.leo.halves).toBe(MAX_HALVES - 1);
    expect(after.state.battle).toMatchObject({ phase: "choose", hits: 3 });
  });

  it("is lost with the last half heart, and Leo tries again in the field", () => {
    const { state, types } = turn(inBattle("slime", { halves: 1 }), "math", false);
    expect(types).toContain("lost");
    expect(state).toMatchObject({ lost: true, battle: null });
    const again = playFor(playFor(state, {}, LOST_SECONDS).state, { swing: true }, 0.05).state;
    expect(again).toMatchObject({ lost: false, battle: null });
    expect(again.leo).toMatchObject({ halves: MAX_HALVES, busy: null });
  });

  it("can always be run from, at no cost", () => {
    const start = inBattle("dokka", { halves: 1 });
    const { state, events } = press(start, COMMANDS.indexOf("run"), PHASE_SECONDS.fled! + 0.1);
    expect(events).toEqual([{ type: "battleFled" }]);
    expect(state).toMatchObject({ battle: null, gems: 0 });
    expect(state.leo).toMatchObject({ halves: 1, busy: null, x: start.leo.x, z: start.leo.z });
    expect(state.leo.safe).toBeGreaterThan(1);
  });

  it("doesn't take a press from the part before for an answer", () => {
    const start = inBattle();
    const asked = press(start, 0).state;
    expect(asked.battle!.phase).toBe("ask");
    expect(playFor(asked, { answer: asked.battle!.question!.right }, 0.05).state.battle!.phase).toBe("ask");
  });

  it("has the battle music until it is over, and its own sounds", () => {
    const start = inBattle();
    expect(tuneFor(start)).toMatchObject({ battle: "battle3d", danger: 1 });
    expect(tuneFor(press(start, 2).state)).toMatchObject({ danger: 0 });
    expect(cuesFor3d([{ type: "battleBegan", kind: "slime" }]).map((c) => c.name)).toEqual(["battleBegins"]);
  });

  it("is drawn on its stage, and leaves the field as it was", () => {
    const start = inBattle();
    const seen = staged(start, false);
    expect(seen.place.id).toBe("glade");
    expect(seen.here.foes).toMatchObject([{ kind: "slime", ...FOE_STANDS }]);
    expect(start.place.id).toBe("forest");
    const calm = field(5);
    expect(staged(calm, false)).toBe(calm);
    expect(OPEN).toHaveLength(calm.place.map.depth);
  });
});

describe("the kanji attack's questions", () => {
  it("come from the chosen grades, and none twice until all have been asked", () => {
    let world: World3dState = { ...inBattle(), player: { grades: [1, 3], calm: false } };
    const asked: string[] = [];
    const all = quizKanji([1, 3]);
    for (let i = 0; i < all.length; i++) {
      const up = playFor({ ...world, battle: { ...world.battle!, phase: "choose", time: 1 } }, { answer: 1 }, 0.02, seededRng(i)).state;
      asked.push(up.battle!.question!.ask);
      world = up;
    }
    expect(new Set(asked)).toEqual(new Set(all));
  });
});
