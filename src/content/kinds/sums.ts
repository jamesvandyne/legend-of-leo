import { randomInt, type Rng } from "../../rng";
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
      rule: `Munch every sum that makes ${t}<br><ruby>答<rt>こた</rt></ruby>えが${t}になる<ruby>足<rt>た</rt></ruby>し<ruby>算<rt>ざん</rt></ruby>を<ruby>全部<rt>ぜんぶ</rt></ruby><ruby>食<rt>た</rt></ruby>べよう！`,
      isCorrect: (c) => total(c) === t,
      explainWrong: (c) => `Oops! ${c} = ${total(c)}, not ${t}. / ざんねん！${c}は ${total(c)}だよ。`,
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
