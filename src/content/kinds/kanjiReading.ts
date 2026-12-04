import { pick } from "../../rng";
import { readingRooms, taughtReadings, type ReadingRoom } from "../kanji";
import { strings } from "../../text/strings";
import type { RoomKind } from "../types";

export interface KanjiReadingOptions {
  /** School grades whose kanji appear, such as [1] or [1, 2]. */
  grades: readonly number[];
}

/** The most readings shown for a kanji after a room: some have ten. */
export const MAX_READINGS_SHOWN = 4;

/** A kanji's taught readings joined with ・, the first few only. */
export function readingsText(kanji: string): string {
  const readings = taughtReadings(kanji);
  const shown = readings.slice(0, MAX_READINGS_SHOWN).join("・");
  return readings.length > MAX_READINGS_SHOWN ? shown + "…" : shown;
}

const roomsByGrades = new Map<string, ReadingRoom[]>();

function roomsFor(grades: readonly number[]): ReadingRoom[] {
  const key = [...grades].sort().join(",");
  let rooms = roomsByGrades.get(key);
  if (!rooms) roomsByGrades.set(key, (rooms = readingRooms(grades)));
  if (rooms.length === 0) throw new Error(`No reading rooms for grades ${key}`);
  return rooms;
}

/** Munch every kanji with a given reading. */
export const kanjiReading: RoomKind<KanjiReadingOptions> = {
  id: "kanjiReading",
  question({ grades }, rng) {
    const { reading, correct, wrong } = pick(rng, roomsFor(grades));
    return {
      key: reading,
      rule: strings.kanjiRule(reading),
      isCorrect: (c) => correct.includes(c),
      explainWrong: (c) => strings.notRead(c, reading),
      describe: (c) => (correct.includes(c) ? reading : readingsText(c)),
      correctAnswer: (r) => pick(r, correct),
      wrongAnswer: (r) => pick(r, wrong),
    };
  },
};
