// The answers munched in a room, kept for the table on the end panel: for
// each question asked (a boss fight asks several), what was munched, right
// or wrong, and after a loss the right answers still left on the board.

import type { RoomContent } from "../content";
import type { GameEvent } from "../game";
import type { Bilingual } from "../text";

export interface Answer {
  cell: string;
  right: boolean;
  /** What the answer really is, such as a kanji's readings or "= 13". */
  note: string;
}

export interface AnswerGroup {
  rule: Bilingual;
  /** In the order munched, each answer once. */
  munched: Answer[];
  /** Right answers not munched, filled in by withLeft(). */
  left: Answer[];
}

type Room = Pick<RoomContent, "rule" | "isCorrect" | "describe">;

const answer = (room: Room, cell: string): Answer => ({ cell, right: room.isCorrect(cell), note: room.describe(cell) });

/** Start a group for a new question. */
export function askQuestion(log: readonly AnswerGroup[], room: Room): AnswerGroup[] {
  return [...log, { rule: room.rule, munched: [], left: [] }];
}

/** Add a game step's munches to the current question. An answer munched
 *  again (the same kanji on two squares) is listed once. */
export function recordMunches(log: readonly AnswerGroup[], events: readonly GameEvent[], room: Room): AnswerGroup[] {
  const current = log.at(-1);
  if (!current) return [...log];
  const munched = [...current.munched];
  for (const e of events) {
    if (e.type !== "munchGood" && e.type !== "munchBad") continue;
    if (!munched.some((a) => a.cell === e.cell)) munched.push(answer(room, e.cell));
  }
  return munched.length === current.munched.length ? [...log] : [...log.slice(0, -1), { ...current, munched }];
}

/** Note the right answers still on the board under the current question,
 *  each once, leaving out any already munched. Eaten squares are "". */
export function withLeft(log: readonly AnswerGroup[], cells: readonly string[], room: Room): AnswerGroup[] {
  const current = log.at(-1);
  if (!current) return [...log];
  const left: Answer[] = [];
  for (const cell of cells) {
    if (!cell || !room.isCorrect(cell)) continue;
    if (current.munched.some((a) => a.cell === cell) || left.some((a) => a.cell === cell)) continue;
    left.push(answer(room, cell));
  }
  return [...log.slice(0, -1), { ...current, left }];
}

/** The groups worth showing: those with something munched or left. */
export function shownAnswers(log: readonly AnswerGroup[]): AnswerGroup[] {
  return log.filter((g) => g.munched.length > 0 || g.left.length > 0);
}
