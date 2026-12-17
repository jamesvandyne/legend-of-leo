// A round at the Number Mill: one turn of a wheel, fact by fact, and which
// wheel to turn after it.

import { fact, paddleNumbers, sacksFor, type Wheel, type WheelKind } from "../content/mill";
import { pick, shuffle, type Rng } from "../rng";
import type { WheelResults } from "../world/progress";

export interface MillRound {
  readonly wheel: Wheel;
  /** The paddles in the order asked: each one once, then those missed again
   *  in the order they were missed. */
  readonly order: readonly number[];
  /** Which of `order` is being asked, from 0. */
  readonly at: number;
  /** Whether its right sack has been found. */
  readonly solved: boolean;
  /** The numbers on the four sacks. */
  readonly sacks: readonly number[];
}

export function newMillRound(wheel: Wheel, rng: Rng): MillRound {
  const order = shuffle(paddleNumbers(wheel), rng);
  return { wheel, order, at: 0, solved: false, sacks: sacksFor(wheel, order[0], rng) };
}

/** The paddle being asked. */
export const currentPaddle = (round: MillRound): number => round.order[round.at];

/** The paddles whose first sack was wrong: they come back after the others. */
export const missedPaddles = (round: MillRound): readonly number[] => round.order.slice(round.wheel.paddles);

/** The paddles lit so far: those found right and not still to come back. */
export function litPaddles(round: MillRound): number[] {
  const toCome = round.order.slice(round.at + (round.solved ? 1 : 0));
  return paddleNumbers(round.wheel).filter((n) => !toCome.includes(n));
}

export const isFinished = (round: MillRound): boolean => round.solved && round.at === round.order.length - 1;

/** Whether the wheel was finished with every first sack right. */
export const isGolden = (round: MillRound): boolean => isFinished(round) && missedPaddles(round).length === 0;

/** The round after a sack is picked. Once the fact is answered, picking does
 *  nothing until the next. */
export function tapSack(round: MillRound, sack: number): MillRound {
  if (round.solved) return round;
  const n = currentPaddle(round);
  if (sack === fact(round.wheel, n).answer) return { ...round, solved: true };
  return missedPaddles(round).includes(n) ? round : { ...round, order: [...round.order, n] };
}

/** The round moved on to its next fact, or unchanged if this one isn't
 *  answered yet or was the last. */
export function nextFact(round: MillRound, rng: Rng): MillRound {
  if (!round.solved || isFinished(round)) return round;
  const at = round.at + 1;
  return { ...round, at, solved: false, sacks: sacksFor(round.wheel, round.order[at], rng) };
}

/** The wheel to turn after the one with id `after`: the first of those shown
 *  that isn't finished, then the first that isn't golden (that same wheel
 *  only if no other is left), then any other at random. */
export function nextWheel(shown: readonly Wheel[], results: WheelResults, after: string, rng: Rng): Wheel {
  const others = shown.filter((w) => w.id !== after);
  return (
    shown.find((w) => !results[w.id]) ??
    others.find((w) => results[w.id] !== "golden") ??
    shown.find((w) => results[w.id] !== "golden") ??
    pick(rng, others)
  );
}

/** Whether every wheel of a kind is golden, which earns it a seal. */
export function allGolden(shown: readonly Wheel[], kind: WheelKind, results: WheelResults): boolean {
  const wheels = shown.filter((w) => w.kind === kind);
  return wheels.length > 0 && wheels.every((w) => results[w.id] === "golden");
}
