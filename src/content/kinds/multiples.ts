import { randomInt } from "../../rng";
import { strings } from "../../text/strings";
import type { RoomKind } from "../types";

/** Munch the multiples of n, for n from 2 to 9. */
export const multiples: RoomKind = {
  id: "multiples",
  question(_options, rng) {
    const n = randomInt(rng, 2, 9);
    return {
      key: "x" + n,
      rule: strings.multiplesRule(n),
      isCorrect: (c) => +c % n === 0,
      explainWrong: (c) => strings.notMultiple(c, n),
      correctAnswer: (r) => String(n * randomInt(r, 1, 9)),
      wrongAnswer: (r) => {
        let v;
        do v = randomInt(r, 1, 9 * n);
        while (v % n === 0);
        return String(v);
      },
    };
  },
};
