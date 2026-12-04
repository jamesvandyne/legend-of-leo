import { randomInt, type Rng } from "../../rng";
import { strings } from "../../text/strings";
import type { RoomKind } from "../types";

const total = (c: string) => c.split("+").reduce((a, b) => a + +b, 0);

/** A sum of two positive numbers that makes v, such as "2+4" for 6. */
const sumMaking = (rng: Rng, v: number) => {
  const a = randomInt(rng, 1, v - 1);
  return a + "+" + (v - a);
};

/** Munch every sum that makes t, for t from 6 to 15. */
export const sums: RoomKind = {
  id: "sums",
  question(_options, rng) {
    const t = randomInt(rng, 6, 15);
    return {
      key: "+" + t,
      rule: strings.sumsRule(t),
      isCorrect: (c) => total(c) === t,
      explainWrong: (c) => strings.wrongSum(c, total(c), t),
      describe: (c) => `= ${total(c)}`,
      correctAnswer: (r) => sumMaking(r, t),
      wrongAnswer: (r) => {
        let v;
        do v = randomInt(r, t - 3, t + 3);
        while (v === t);
        return sumMaking(r, v);
      },
    };
  },
};
