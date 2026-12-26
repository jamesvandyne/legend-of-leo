// Battles: while Leo walks in the wild, a monster he can't see surprises him
// now and then. They take turns, on a stage of their own. He picks a math or
// a kanji attack and answers its question, for as long as he likes. A right
// answer hits. After a wrong one the monster hits him instead. He can always
// run away.

import { quizKanji, readingQuiz } from "../../content/readingQuiz";
import { pick, type Rng } from "../../rng";
import { holdsBall } from "./ball";
import { askFact, nextFresh } from "./facts";
import { nearestFoe } from "./foes/hurt";
import type { FoeKind } from "./foes/types";
import { hurtLeo } from "./hearts";
import { squareAt, type Ground } from "./map";
import { FOE_STANDS } from "./places/arenas";
import type { Emit, PlaceId, Spot, Step, World3dState } from "./types";

/** What a place says about its battles. */
export interface Wild {
  readonly kinds: readonly FoeKind[];
  /** The place the battle is seen in. */
  readonly arena: PlaceId;
  /** None start on this ground. */
  readonly notOn?: Ground;
}

/** How far Leo has to walk until the next battle. */
export interface Prowl {
  /** In squares. */
  readonly left: number;
  /** Where he was a moment ago. */
  readonly from: Spot;
}

export type Attack = "math" | "kanji";
/** What Leo can do on his turn, in the order the buttons are in. */
export const COMMANDS = ["math", "kanji", "run"] as const;
export type Command = (typeof COMMANDS)[number];

export interface BattleQuestion {
  readonly attack: Attack;
  /** "6 × 7 = ?" or a kanji. */
  readonly ask: string;
  /** With its answer: "6 × 7 = 42" or "森 = もり". */
  readonly solved: string;
  /** What flies at the monster: the number, or the kanji. */
  readonly flies: string;
  readonly choices: readonly string[];
  /** Which choice is right. */
  readonly right: number;
}

/** The parts of a battle:
 *  - enter: the monster appears
 *  - choose: Leo's turn, for as long as he likes
 *  - ask: his question, for as long as he likes
 *  - strike: he was right, and hits
 *  - miss: he was wrong, and the answer shows
 *  - hurt: the monster hits him
 *  - won, fled: how it ended */
export type Phase = "enter" | "choose" | "ask" | "strike" | "miss" | "hurt" | "won" | "fled";

export interface Battle {
  readonly kind: FoeKind;
  readonly hits: number;
  readonly phase: Phase;
  /** Seconds since the phase began, and since the battle did. */
  readonly time: number;
  readonly age: number;
  /** The one that is up, or the last one. */
  readonly question: BattleQuestion | null;
  /** Which choice Leo picked, once he has. */
  readonly picked: number | null;
}

/** How many hits each monster takes, and the attack that counts double. */
export const WILD_FOES: Partial<Record<FoeKind, { readonly hits: number; readonly weak: Attack }>> = {
  slime: { hits: 3, weak: "math" },
  thornling: { hits: 4, weak: "kanji" },
  dokka: { hits: 5, weak: "math" },
  scorpion: { hits: 4, weak: "math" },
  cactling: { hits: 4, weak: "kanji" },
  sandSlime: { hits: 3, weak: "kanji" },
};

/** Squares Leo walks before the first battle, and between two. */
export const FIRST_BATTLE = 30;
const BETWEEN = { least: 40, most: 80 };
/** A step on a path counts this much, so it is the calmer way to go. */
const ON_PATH = 0.5;
/** Further than this in one step isn't walking. */
const JUMPED = 1;
/** No battle starts with a monster he can see this near, or a way out. */
const FOE_NEAR = 6;
const EXIT_NEAR = 4;
/** Nothing in the field can hurt him for this long after one. */
const SAFE_AFTER = 2;

export const PHASE_SECONDS: Readonly<Partial<Record<Phase, number>>> = { enter: 1.9, strike: 1.5, miss: 2.2, hurt: 1.1, won: 2.4, fled: 1.1 };
/** Presses before this don't count, so one meant for the last part can't be
 *  an answer. */
export const READY_SECONDS = 0.35;
/** When in "strike" the monster is hit, and when in "hurt" Leo is. */
export const HIT_AT = 0.55;
const FOE_HITS_AT = 0.4;
const HALVES = 1;

/** Twice as much with the attack it is weak to. */
export const damageOf = (kind: FoeKind, attack: Attack): number => (WILD_FOES[kind]!.weak === attack ? 2 : 1);

/** Count what Leo walks, and start a battle when it is time and all is quiet. */
export const stepProwl: Step = (world, _input, _seconds, emit, rng) => {
  const { leo, place, prowl } = world;
  if (!place.wild) return world;
  const ground = place.map.ground[squareAt(place.map, leo.x, leo.z)];
  const gone = Math.hypot(leo.x - prowl.from.x, leo.z - prowl.from.z);
  const counts = leo.walking && gone < JUMPED && ground !== place.wild.notOn;
  const left = prowl.left - (counts ? gone * (ground === "path" ? ON_PATH : 1) : 0);
  const next = { ...world, prowl: { left, from: { x: leo.x, z: leo.z } } };
  return left <= 0 && counts && isQuiet(world) ? startBattle(next, pick(rng, place.wild.kinds), emit) : next;
};

/** Whether nothing else is going on that a battle would spoil. */
function isQuiet(world: World3dState): boolean {
  const { leo, place, here } = world;
  const foe = nearestFoe(world, leo);
  return (
    here.stage !== "boss" &&
    !leo.busy &&
    leo.mount === null &&
    leo.height === 0 &&
    leo.swim === 0 &&
    leo.safe === 0 &&
    !leo.swing &&
    !leo.shield &&
    !leo.carry &&
    !holdsBall(world) &&
    (!foe || foe.distance > FOE_NEAR) &&
    place.exits.every((e) => Math.hypot(e.x - leo.x, e.z - leo.z) > EXIT_NEAR)
  );
}

export function startBattle(world: World3dState, kind: FoeKind, emit: Emit): World3dState {
  emit({ type: "battleBegan", kind });
  return {
    ...world,
    leo: { ...world.leo, busy: "battling", walking: false, swing: null, shield: false, push: { x: 0, z: 0 } },
    battle: { kind, hits: WILD_FOES[kind]!.hits, phase: "enter", time: 0, age: 0, question: null, picked: null },
  };
}

/** Played alone while there is a battle, so nothing in the field moves. */
export const stepBattle: Step = (world, input, seconds, emit, rng) => {
  if (!world.battle) return world;
  const before = world.battle.time;
  const battle: Battle = { ...world.battle, time: before + seconds, age: world.battle.age + seconds };
  const next = { ...world, battle };
  const { phase, time, question } = battle;
  const passes = (at: number) => before < at && time >= at;
  const isOver = time >= (PHASE_SECONDS[phase] ?? Infinity);
  const pressed = time >= READY_SECONDS ? input.answer : undefined;
  switch (phase) {
    case "enter":
      return isOver ? into(next, "choose") : next;
    case "choose": {
      const command = pressed === undefined ? undefined : COMMANDS[pressed];
      if (!command) return next;
      if (command !== "run") return askLeo(next, command, emit, rng);
      emit({ type: "battleFled" });
      return into(next, "fled");
    }
    case "ask": {
      if (pressed === undefined || !question || !(pressed in question.choices)) return next;
      const right = pressed === question.right;
      emit(right ? { type: "swung" } : { type: "battleMissed" });
      return into(next, right ? "strike" : "miss", { picked: pressed });
    }
    case "strike":
      if (passes(HIT_AT)) return hitFoe(next, battle, emit);
      if (!isOver) return next;
      return battle.hits > 0 ? into(next, "choose") : win(next, battle, emit);
    case "miss":
      return isOver ? into(next, "hurt") : next;
    case "hurt": {
      if (passes(FOE_HITS_AT)) {
        // Nothing keeps him safe here, and he isn't knocked anywhere.
        const hurt = hurtLeo({ ...next, leo: { ...next.leo, safe: 0 } }, HALVES, next.leo, emit, 0);
        return hurt.lost ? over(hurt, rng) : { ...hurt, leo: { ...hurt.leo, safe: 0 } };
      }
      return isOver ? into(next, "choose") : next;
    }
    case "won":
    case "fled":
      return isOver ? over(next, rng) : next;
  }
};

const into = (world: World3dState, phase: Phase, more: Partial<Battle> = {}): World3dState => ({
  ...world,
  battle: { ...world.battle!, phase, time: 0, ...more },
});

function askLeo(world: World3dState, attack: Attack, emit: Emit, rng: Rng): World3dState {
  emit({ type: "battleAsked", attack });
  if (attack === "math") {
    const { asked, factsAsked } = askFact(world, rng);
    const { question, fact, answer, choices } = asked;
    const up: BattleQuestion = { attack, ask: question, solved: fact, flies: String(answer), choices: choices.map(String), right: choices.indexOf(answer) };
    return into({ ...world, factsAsked }, "ask", { question: up, picked: null });
  }
  const { item, asked } = nextFresh(quizKanji(world.player.grades), (k) => k, world.kanjiAsked, rng);
  const { kanji, answer, choices } = readingQuiz(item, rng);
  const up: BattleQuestion = { attack, ask: kanji, solved: `${kanji} = ${answer}`, flies: kanji, choices, right: choices.indexOf(answer) };
  return into({ ...world, kanjiAsked: asked }, "ask", { question: up, picked: null });
}

function hitFoe(world: World3dState, battle: Battle, emit: Emit): World3dState {
  const { kind, question } = battle;
  const hits = Math.max(0, battle.hits - damageOf(kind, question!.attack));
  emit({ type: "foeHit", kind, at: FOE_STANDS });
  if (!hits) emit({ type: "foeBeaten", kind, at: FOE_STANDS });
  return { ...world, battle: { ...battle, hits } };
}

function win(world: World3dState, { kind }: Battle, emit: Emit): World3dState {
  const gems = WILD_FOES[kind]!.hits;
  emit({ type: "battleWon", kind, gems });
  return into({ ...world, gems: world.gems + gems }, "won");
}

/** Back where he was, with a while until the next one. */
function over(world: World3dState, rng: Rng): World3dState {
  const { leo } = world;
  const left = BETWEEN.least + rng() * (BETWEEN.most - BETWEEN.least);
  return { ...world, battle: null, prowl: { left, from: { x: leo.x, z: leo.z } }, leo: { ...leo, busy: null, safe: SAFE_AFTER } };
}
