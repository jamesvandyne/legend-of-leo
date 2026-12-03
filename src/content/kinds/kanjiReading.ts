import { pick } from "../../rng";
import { readingRooms, type ReadingRoom } from "../kanji";
import { strings } from "../../text/strings";
import type { RoomKind } from "../types";

export interface KanjiReadingOptions {
  /** School grades whose kanji appear, such as [1] or [1, 2]. */
  grades: readonly number[];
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
      correctAnswer: (r) => pick(r, correct),
      wrongAnswer: (r) => pick(r, wrong),
    };
  },
};
