// Math questions for fights, from the Number Mill's facts.

import { fact, paddleNumbers, sacksFor, wheelsFor } from "../../content/mill";
import { pick, type Rng } from "../../rng";
import type { World3dState } from "./types";

export interface FactAsked {
  /** "6 × 7 = ?", and with its answer, "6 × 7 = 42". */
  readonly question: string;
  readonly fact: string;
  readonly answer: number;
  /** Four, in the order they are shown. */
  readonly choices: readonly number[];
}

/** One of `all` that isn't in `asked`, or any but the last once every one
 *  has been, with the list to remember next. */
export function nextFresh<T>(all: readonly T[], keyOf: (item: T) => string, asked: readonly string[], rng: Rng): { item: T; asked: readonly string[] } {
  const fresh = all.filter((item) => !asked.includes(keyOf(item)));
  const last = asked[asked.length - 1];
  const item = pick(rng, fresh.length ? fresh : all.filter((i) => keyOf(i) !== last));
  return { item, asked: fresh.length ? [...asked, keyOf(item)] : [keyOf(item)] };
}

/** A fact Leo hasn't been asked yet, or any once he has had them all. */
export function askFact({ player, factsAsked }: World3dState, rng: Rng): { asked: FactAsked; factsAsked: readonly string[] } {
  const all = wheelsFor(player.grades).flatMap((wheel) => paddleNumbers(wheel).map((n) => ({ wheel, n })));
  const next = nextFresh(all, ({ wheel, n }) => `${wheel.id} ${n}`, factsAsked, rng);
  const { wheel, n } = next.item;
  const { question, answer, ask, makes } = fact(wheel, n);
  return { asked: { question, fact: `${ask} ${makes}`, answer, choices: sacksFor(wheel, n, rng) }, factsAsked: next.asked };
}
