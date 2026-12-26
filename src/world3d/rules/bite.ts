// The King Cobra's bite. When it lands everything stops for a question from
// the Number Mill, with four answers and a few seconds. A right answer
// blocks the bite. A wrong one, or none, costs Leo a whole heart.

import { fact, paddleNumbers, sacksFor, wheelsFor } from "../../content/mill";
import { pick, type Rng } from "../../rng";
import type { Foe } from "./foes/types";
import { hurtLeo } from "./hearts";
import type { Emit, Step, World3dState } from "./types";

export interface Bite {
  /** Whose it is. */
  readonly foe: number;
  /** "6 × 7 = ?", and with its answer, "6 × 7 = 42". */
  readonly question: string;
  readonly fact: string;
  readonly answer: number;
  /** Four, in the order they are shown. */
  readonly choices: readonly number[];
  /** Seconds since it was asked, or since it was answered. */
  readonly time: number;
  /** Which choice Leo picked, "late" if he didn't, or null so far. */
  readonly picked: number | "late" | null;
}

export const BITE_SECONDS = 8;
/** Answers before this don't count, so what he was already pressing in the
 *  fight can't be one. */
export const READY_SECONDS = 0.5;
/** How long the answer shows before the fight goes on. */
export const SHOWN_SECONDS = { right: 0.8, wrong: 2 } as const;
const HALVES = 2;
const KNOCK = 9;
const KNOCK_BACK = 4;

export const isRight = ({ picked, choices, answer }: Bite): boolean => typeof picked === "number" && choices[picked] === answer;

/** Ask a question he hasn't been asked yet, or any once he has had them all. */
export function biteLeo(world: World3dState, foe: Foe, emit: Emit, rng: Rng): World3dState {
  const all = wheelsFor(world.player.grades).flatMap((wheel) => paddleNumbers(wheel).map((n) => ({ wheel, n, key: `${wheel.id} ${n}` })));
  const fresh = all.filter((f) => !world.factsAsked.includes(f.key));
  const last = world.factsAsked[world.factsAsked.length - 1];
  const { wheel, n, key } = pick(rng, fresh.length ? fresh : all.filter((f) => f.key !== last));
  const { question, answer, ask, makes } = fact(wheel, n);
  emit({ type: "asked" });
  return {
    ...world,
    leo: { ...world.leo, busy: "asked", walking: false, swing: null, shield: false },
    bite: { foe: foe.id, question, fact: `${ask} ${makes}`, answer, choices: sacksFor(wheel, n, rng), time: 0, picked: null },
    factsAsked: fresh.length ? [...world.factsAsked, key] : [key],
  };
}

/** Played alone while there is a bite, so nothing else moves. */
export const stepBite: Step = (world, input, seconds, emit) => {
  const { bite } = world;
  if (!bite) return world;
  const time = bite.time + seconds;
  if (bite.picked === null) {
    const { answer } = input;
    const picked: Bite["picked"] = answer !== undefined && answer in bite.choices && time >= READY_SECONDS ? answer : time >= BITE_SECONDS ? "late" : null;
    if (picked === null) return { ...world, bite: { ...bite, time } };
    const answered: Bite = { ...bite, picked, time: 0 };
    emit({ type: "answered", right: isRight(answered) });
    return { ...world, bite: answered };
  }
  const right = isRight(bite);
  if (time < SHOWN_SECONDS[right ? "right" : "wrong"]) return { ...world, bite: { ...bite, time } };
  emit({ type: "biteOver", fact: bite.fact, end: right ? "blocked" : bite.picked === "late" ? "late" : "wrong" });
  return right ? block(world, bite) : hurt(world, bite, emit);
};

/** Leo is free again, and the cobra is in another mood. */
function goOn(world: World3dState, bite: Bite, change: (foe: Foe) => Partial<Foe>): World3dState {
  const foes = world.here.foes.map((f) => (f.id === bite.foe ? { ...f, ...change(f) } : f));
  return { ...world, bite: null, leo: { ...world.leo, busy: null }, here: { ...world.here, foes } };
}

function block(world: World3dState, bite: Bite): World3dState {
  const { leo } = world;
  const next = goOn(world, bite, (foe) => {
    const away = Math.hypot(foe.x - leo.x, foe.z - leo.z) || 1;
    const push = { x: ((foe.x - leo.x) / away) * KNOCK_BACK, z: ((foe.z - leo.z) / away) * KNOCK_BACK };
    return { mood: "dizzy", left: 1.6, push };
  });
  return { ...next, leo: { ...next.leo, safe: 0.8 } };
}

function hurt(world: World3dState, bite: Bite, emit: Emit): World3dState {
  const foe = world.here.foes.find((f) => f.id === bite.foe);
  const next = goOn(world, bite, () => ({ mood: "back", left: 1 }));
  if (!foe) return next;
  const bitten = hurtLeo(next, HALVES, foe, emit, KNOCK);
  return { ...bitten, leo: { ...bitten.leo, safe: 1.2 } };
}
