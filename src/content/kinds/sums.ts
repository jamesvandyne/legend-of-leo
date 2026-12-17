import { randomInt, type Rng } from "../../rng";
import { strings } from "../../text/strings";
import type { RoomKind } from "../types";

export interface SumsOptions {
  /** The highest school grade selected: it sets how big the numbers get. */
  grade: number;
}

interface Level {
  /** The totals asked for, from least to most. Wrong answers stay in this
   *  range too, so every square is a sum taught by then. */
  least: number;
  most: number;
  /** The biggest number added. */
  biggestAdded: number;
}

/** Grade 1 makes 5 to 10 (2+4 = 6). */
export const GRADE_1: Level = { least: 5, most: 10, biggestAdded: 9 };
/** Grade 2 and up carry: two single digits making 11 to 15 (7+6 = 13). */
const GRADE_2: Level = { least: 11, most: 15, biggestAdded: 9 };

const total = (c: string) => c.split("+").reduce((a, b) => a + +b, 0);

/** A sum of two positive numbers that makes v, such as "2+4" for 6. */
const sumMaking = (rng: Rng, v: number, level: Level) => {
  const a = randomInt(rng, Math.max(1, v - level.biggestAdded), Math.min(level.biggestAdded, v - 1));
  return a + "+" + (v - a);
};

/** Munch every sum that makes t. */
export const sums: RoomKind<SumsOptions> = {
  id: "sums",
  question({ grade }, rng) {
    const level = grade >= 2 ? GRADE_2 : GRADE_1;
    const t = randomInt(rng, level.least, level.most);
    return {
      key: "+" + t,
      rule: strings.sumsRule(t),
      isCorrect: (c) => total(c) === t,
      explainWrong: (c) => strings.wrongSum(c, total(c), t),
      describe: (c) => `= ${total(c)}`,
      correctAnswer: (r) => sumMaking(r, t, level),
      wrongAnswer: (r) => {
        let v;
        do v = randomInt(r, Math.max(level.least, t - 3), Math.min(level.most, t + 3));
        while (v === t);
        return sumMaking(r, v, level);
      },
    };
  },
};
