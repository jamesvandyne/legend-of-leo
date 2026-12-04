import { randomInt, type Rng } from "../../rng";
import { strings } from "../../text/strings";
import type { RoomKind } from "../types";

/** The division sign shown on the squares. */
const DIVIDE = "÷";

const quotient = (c: string) => {
  const [a, b] = c.split(DIVIDE);
  return +a / +b;
};

/** A division by 2 to 9 that makes v with nothing left over, such as
 *  "24÷6" for 4: the times tables worked backwards. */
const divisionMaking = (rng: Rng, v: number) => {
  const d = randomInt(rng, 2, 9);
  return v * d + DIVIDE + d;
};

/** Munch every division that makes t, for t from 2 to 9. */
export const division: RoomKind = {
  id: "division",
  question(_options, rng) {
    const t = randomInt(rng, 2, 9);
    return {
      key: "/" + t,
      rule: strings.divisionRule(t),
      isCorrect: (c) => quotient(c) === t,
      explainWrong: (c) => strings.wrongQuotient(c, quotient(c), t),
      describe: (c) => `= ${quotient(c)}`,
      correctAnswer: (r) => divisionMaking(r, t),
      wrongAnswer: (r) => {
        // Stay within the times tables: the answer is never above 9.
        let v;
        do v = randomInt(r, Math.max(1, t - 3), Math.min(9, t + 3));
        while (v === t);
        return divisionMaking(r, v);
      },
    };
  },
};
