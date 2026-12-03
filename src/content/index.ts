// Room content: what a room asks, and which answer goes on each square.
// generateRoom() works with any RoomKind and enforces the one rule every
// room must follow: a wrong answer is never also correct.

import { pick, type Rng } from "../rng";
import type { Question, RoomContent, RoomKind } from "./types";

export type { Question, RoomContent, RoomKind } from "./types";
export { availableGrades } from "./kanji";
export { kanjiReading, type KanjiReadingOptions } from "./kinds/kanjiReading";
export { multiples } from "./kinds/multiples";
export { sums } from "./kinds/sums";

/** How many squares hold a correct answer. */
export const CORRECT_PER_ROOM = 8;

/** Wrong answers redrawn before deciding a kind is broken. */
const MAX_REDRAWS = 100;

/** A kind that picks one of several kinds at random for each room. */
export function oneOf<O>(id: string, kinds: RoomKind<O>[]): RoomKind<O> {
  return { id, question: (options, rng) => pick(rng, kinds).question(options, rng) };
}

/**
 * Build a room of `size` squares. `avoid` is the previous room's key: the
 * question is drawn again until it differs, so rooms don't repeat back to back.
 */
export function generateRoom<O>(
  kind: RoomKind<O>,
  options: O,
  rng: Rng,
  size: number,
  avoid?: string,
): RoomContent {
  let q: Question;
  do q = kind.question(options, rng);
  while (q.key === avoid);

  const correctSquares = new Set<number>();
  while (correctSquares.size < CORRECT_PER_ROOM) correctSquares.add(Math.floor(rng() * size));

  const cells = Array.from({ length: size }, (_, i) =>
    correctSquares.has(i) ? q.correctAnswer(rng) : safeWrongAnswer(kind.id, q, rng),
  );
  return { key: q.key, rule: q.rule, cells, isCorrect: q.isCorrect, explainWrong: q.explainWrong };
}

function safeWrongAnswer(kindId: string, q: Question, rng: Rng): string {
  for (let i = 0; i < MAX_REDRAWS; i++) {
    const answer = q.wrongAnswer(rng);
    if (!q.isCorrect(answer)) return answer;
  }
  throw new Error(`${kindId} "${q.key}": could not find a wrong answer that is not also correct`);
}
