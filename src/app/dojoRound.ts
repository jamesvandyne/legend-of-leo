// A round in the Dojo: a few kanji, one board each, and which right munches
// count towards stars.

import { taughtReadings } from "../content/kanji";
import type { GameEvent } from "../game";
import { kanjiStars, markReading, type KanjiBook } from "../world/kanjiBook";

export interface DojoRound {
  grade: number;
  kanji: readonly string[];
  /** The kanji on the board, from 0. */
  index: number;
  /** Whether this board has had a wrong munch. Right munches after one earn
   *  nothing, so munching every square can't win stars. */
  missed: boolean;
  /** Each kanji's stars when the round began. */
  before: readonly number[];
}

export function newDojoRound(grade: number, kanji: readonly string[], book: KanjiBook): DojoRound {
  const before = kanji.map((k) => kanjiStars(book, k, taughtReadings(k)));
  return { grade, kanji, index: 0, missed: false, before };
}

/** The round and book after a step's munches on `day`. */
export function creditDojo(
  round: DojoRound,
  book: KanjiBook,
  events: readonly GameEvent[],
  day: string,
): { round: DojoRound; book: KanjiBook } {
  const kanji = round.kanji[round.index];
  let missed = round.missed;
  for (const e of events) {
    if (e.type === "munchBad") missed = true;
    else if (e.type === "munchGood" && !missed) book = markReading(book, kanji, e.cell, day);
  }
  return { round: missed === round.missed ? round : { ...round, missed }, book };
}
