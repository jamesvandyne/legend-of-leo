import { randomInt } from "../../rng";
import type { RoomKind } from "../types";

/** Munch the multiples of n, for n from 2 to 9. */
export const multiples: RoomKind = {
  id: "multiples",
  question(_options, rng) {
    const n = randomInt(rng, 2, 9);
    return {
      key: "x" + n,
      rule: `Munch the multiples of ${n}<br>${n}の<ruby>倍数<rt>ばいすう</rt></ruby>を<ruby>全部<rt>ぜんぶ</rt></ruby><ruby>食<rt>た</rt></ruby>べよう！`,
      isCorrect: (c) => +c % n === 0,
      explainWrong: (c) =>
        `Oops! ${c} is not a multiple of ${n}. / ざんねん！${c}は ${n}の<ruby>倍数<rt>ばいすう</rt></ruby>ではないよ。`,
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
