// Room content: what a room asks, and which answer goes on each square.
// generateRoom() works with any RoomKind and enforces the one rule every
// room must follow: a wrong answer is never also correct.

import { pick, type Rng } from "../rng";
import type { Question, RoomContent, RoomKind } from "./types";

export type { Question, RoomContent, RoomKind } from "./types";
export { availableGrades } from "./kanji";
export { kanjiReading, type KanjiReadingOptions } from "./kinds/kanjiReading";
export { division } from "./kinds/division";
export { math, type MathOptions } from "./kinds/math";
export { multiples } from "./kinds/multiples";
export { subtraction, type SubtractionOptions } from "./kinds/subtraction";
export { sums, type SumsOptions } from "./kinds/sums";
export { times } from "./kinds/times";

/** Wrong answers redrawn before deciding a kind is broken. */
const MAX_REDRAWS = 100;

/** Questions drawn while looking for one not asked yet, before deciding
 *  every question has been asked. */
const MAX_QUESTION_DRAWS = 300;

/** A kind that picks one of several kinds at random for each room. */
export function oneOf<O>(id: string, kinds: RoomKind<O>[]): RoomKind<O> {
  return { id, question: (options, rng) => pick(rng, kinds).question(options, rng) };
}

/**
 * Build a room of `size` squares, `correct` of them holding a correct
 * answer. `asked` holds the keys of questions already
 * asked, oldest first: the question is drawn again until it is a new one. If
 * every question seems to have been asked, it settles for one that differs
 * from the last, so rooms never repeat back to back.
 */
export function generateRoom<O>(
  kind: RoomKind<O>,
  options: O,
  rng: Rng,
  size: number,
  correct: number,
  asked: readonly string[] = [],
): RoomContent {
  const last = asked.at(-1);
  let q = kind.question(options, rng);
  let fallback = q.key === last ? undefined : q;
  for (let i = 1; i < MAX_QUESTION_DRAWS && asked.includes(q.key); i++) {
    q = kind.question(options, rng);
    if (q.key !== last) fallback ??= q;
  }
  if (asked.includes(q.key) && fallback) q = fallback;

  const correctSquares = new Set<number>();
  while (correctSquares.size < correct) correctSquares.add(Math.floor(rng() * size));

  const cells = Array.from({ length: size }, (_, i) =>
    correctSquares.has(i) ? q.correctAnswer(rng) : safeWrongAnswer(kind.id, q, rng),
  );
  return { key: q.key, rule: q.rule, cells, isCorrect: q.isCorrect, explainWrong: q.explainWrong, describe: q.describe };
}

/** The questions asked after asking `key`. Once a question comes round
 *  again (every one has been asked), the list starts over from it. */
export function remember(asked: readonly string[], key: string): string[] {
  return asked.includes(key) ? [key] : [...asked, key];
}

function safeWrongAnswer(kindId: string, q: Question, rng: Rng): string {
  for (let i = 0; i < MAX_REDRAWS; i++) {
    const answer = q.wrongAnswer(rng);
    if (!q.isCorrect(answer)) return answer;
  }
  throw new Error(`${kindId} "${q.key}": could not find a wrong answer that is not also correct`);
}
