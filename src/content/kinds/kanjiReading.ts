import { pick } from "../../rng";
import { readingRooms, type ReadingRoom } from "../kanji";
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
      rule: `Munch every kanji read 「${reading}」<br>「${reading}」と<ruby>読<rt>よ</rt></ruby>む<ruby>漢字<rt>かんじ</rt></ruby>を<ruby>全部<rt>ぜんぶ</rt></ruby><ruby>食<rt>た</rt></ruby>べよう！`,
      isCorrect: (c) => correct.includes(c),
      explainWrong: (c) =>
        `Oops! ${c} is not read ${reading}. / ざんねん！「${c}」は「${reading}」と<ruby>読<rt>よ</rt></ruby>まないよ。`,
      correctAnswer: (r) => pick(r, correct),
      wrongAnswer: (r) => pick(r, wrong),
    };
  },
};
