// One kanji with four readings to pick from, for the 3D World's battles.

import { pick, shuffle, type Rng } from "../rng";
import { allReadingForms, bookKanji, kanjiByGrade, taughtReadings } from "./kanji";

export interface ReadingQuiz {
  readonly kanji: string;
  readonly answer: string;
  /** In the order they are shown. Only one is a reading of the kanji. */
  readonly choices: readonly string[];
}

const CHOICES = 4;

/** Every kanji a quiz can ask about, for the selected grades. */
export const quizKanji = (grades: readonly number[]): string[] => grades.flatMap(bookKanji);

/** Ask about a kanji. The wrong answers are readings of the
 *  same grade's other kanji, and never one of this kanji's in any form. */
export function readingQuiz(kanji: string, rng: Rng): ReadingQuiz {
  const grade = Object.keys(kanjiByGrade).map(Number).find((g) => kanjiByGrade[g][kanji]);
  if (!grade) throw new Error(`No data for the kanji "${kanji}"`);
  const answer = pick(rng, taughtReadings(kanji));
  const own = allReadingForms(kanjiByGrade[grade][kanji]);
  const others = Array.from(new Set(bookKanji(grade).flatMap(taughtReadings))).filter((r) => !own.has(r));
  return { kanji, answer, choices: shuffle([answer, ...shuffle(others, rng).slice(0, CHOICES - 1)], rng) };
}
