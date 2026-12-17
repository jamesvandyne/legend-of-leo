import { pick, type Rng } from "../../rng";
import type { Question, RoomKind } from "../types";
import { division } from "./division";
import { multiples } from "./multiples";
import { subtraction } from "./subtraction";
import { sums } from "./sums";
import { times } from "./times";

export interface MathOptions {
  /** School grades selected: math is taught up to the highest one. */
  grades: readonly number[];
}

/** The school grade each kind of math is taught from, loosely following
 *  Japan's course of study: sums and subtraction in grade 1 (they carry and
 *  borrow from grade 2), times tables (and so multiples) in grade 2, the facts
 *  making a product in grade 3, division in grade 4. */
export const TAUGHT_FROM = { sums: 1, subtraction: 1, multiples: 2, times: 3, division: 4 } as const;

/** Each kind of math room and the grade it is taught from. */
const KINDS: { from: number; question(grade: number, rng: Rng): Question }[] = [
  { from: TAUGHT_FROM.sums, question: (grade, rng) => sums.question({ grade }, rng) },
  { from: TAUGHT_FROM.subtraction, question: (grade, rng) => subtraction.question({ grade }, rng) },
  { from: TAUGHT_FROM.multiples, question: (_grade, rng) => multiples.question(undefined, rng) },
  { from: TAUGHT_FROM.times, question: (_grade, rng) => times.question(undefined, rng) },
  { from: TAUGHT_FROM.division, question: (_grade, rng) => division.question(undefined, rng) },
];

/** A math room for the selected grades: one of the kinds taught by then, at
 *  random. */
export const math: RoomKind<MathOptions> = {
  id: "math",
  question({ grades }, rng) {
    const grade = Math.max(...grades);
    return pick(rng, KINDS.filter((k) => k.from <= grade)).question(grade, rng);
  },
};
