import { randomInt } from "../../rng";
import { strings } from "../../text/strings";
import type { RoomKind } from "../types";

/** A number in the n times table as "= n × k", or for any other number
 *  the times-table answers either side of it ("3 × 4 = 12, 3 × 5 = 15"). */
export function timesTableText(v: number, n: number): string {
  const k = Math.floor(v / n);
  if (k * n === v) return `= ${n} × ${k}`;
  const above = `${n} × ${k + 1} = ${n * (k + 1)}`;
  return k === 0 ? above : `${n} × ${k} = ${n * k}, ${above}`;
}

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
      describe: (c) => timesTableText(+c, n),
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
