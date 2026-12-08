import { pick, randomInt } from "../../rng";
import { strings } from "../../text/strings";
import type { RoomKind } from "../types";

/** The times sign shown on the squares. */
const TIMES = "×";

/** The products asked for: each is made by several facts in the times
 *  tables of 2 to 9 (24 = 3×8 = 4×6 = 6×4 = 8×3). */
const TARGETS = [12, 16, 18, 24, 36];

const product = (c: string) => {
  const [a, b] = c.split(TIMES);
  return +a * +b;
};

/** A fact from the times tables of 2 to 9, such as "4×6". */
const fact = (a: number, b: number) => a + TIMES + b;

/** Every times-table fact that makes v. */
const factsMaking = (v: number) => {
  const facts: string[] = [];
  for (let a = 2; a <= 9; a++) if (v % a === 0 && v / a >= 2 && v / a <= 9) facts.push(fact(a, v / a));
  return facts;
};

/** Munch every multiplication that makes t, such as 24. */
export const times: RoomKind = {
  id: "times",
  question(_options, rng) {
    const t = pick(rng, TARGETS);
    const correct = factsMaking(t);
    return {
      key: "*" + t,
      rule: strings.timesRule(t),
      isCorrect: (c) => product(c) === t,
      explainWrong: (c) => strings.wrongProduct(c, product(c), t),
      describe: (c) => `= ${product(c)}`,
      correctAnswer: (r) => pick(r, correct),
      wrongAnswer: (r) => {
        // Another fact from the same tables, with a different product.
        for (;;) {
          const a = randomInt(r, 2, 9);
          const b = randomInt(r, 2, 9);
          if (a * b !== t) return fact(a, b);
        }
      },
    };
  },
};
