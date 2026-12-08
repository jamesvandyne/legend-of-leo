// The Dojo's boards: one kanji, with readings on the squares. Leo munches
// the ones that are this kanji's.

import { pick, type Rng } from "../rng";
import { strings } from "../text/strings";
import { allReadingForms, kanjiByGrade, taughtReadings } from "./kanji";
import type { RoomContent } from "./types";

/** The most readings one board asks for: some kanji have eleven. */
export const DOJO_ASKED = 4;

const shuffle = <T>(items: readonly T[], rng: Rng): T[] => {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

/** A board of `size` squares for a kanji of a grade. It asks for up to
 *  DOJO_ASKED of its readings, those not in `lit` first, each on one square.
 *  The rest are readings of the grade's other kanji, never one of this
 *  kanji's in any form. */
export function dojoRoom(
  grade: number,
  kanji: string,
  lit: readonly string[],
  size: number,
  rng: Rng,
): RoomContent {
  const table = kanjiByGrade[grade];
  const all = taughtReadings(kanji);
  const fresh = shuffle(all.filter((r) => !lit.includes(r)), rng);
  const asked = [...fresh, ...shuffle(all.filter((r) => lit.includes(r)), rng)].slice(0, DOJO_ASKED);
  const own = allReadingForms(table[kanji]);
  const others = [...new Set(Object.keys(table).flatMap(taughtReadings))].filter((r) => !own.has(r));
  const wrong = shuffle(others, rng).slice(0, size - asked.length);
  while (wrong.length < size - asked.length) wrong.push(pick(rng, others));
  return {
    key: kanji,
    rule: strings.dojoRule(kanji),
    cells: shuffle([...asked, ...wrong], rng),
    isCorrect: (c) => asked.includes(c),
    explainWrong: (c) => strings.notReadingOf(kanji, c),
    describe: (c) => c,
  };
}
