// Checks on the kanji data files themselves, so a typo in a new grade
// file fails the tests instead of making a wrong room.

import { describe, expect, it } from "vitest";
import { kanjiByGrade } from "../../src/content/kanji";

/** Kyōiku kanji per grade, from the 学年別漢字配当表. */
const KANJI_PER_GRADE: Record<number, number> = { 1: 80, 2: 160, 3: 200, 4: 202, 5: 193, 6: 191 };

const ON = /^[ァ-ヶー]+$/;
const KUN = /^[ぁ-ゖ]+(-[ぁ-ゖ]+)?$/;
const KANJI = /^\p{Script=Han}$/u;

const grades = Object.keys(kanjiByGrade).map(Number);

describe("kanji data", () => {
  it("only has grades 1 to 6", () => {
    for (const g of grades) expect(KANJI_PER_GRADE).toHaveProperty(String(g));
  });

  it("lists each kanji in one grade only", () => {
    const seen = new Map<string, number>();
    for (const g of grades) {
      for (const k of Object.keys(kanjiByGrade[g])) {
        expect(seen.get(k), `${k} is in grades ${seen.get(k)} and ${g}`).toBeUndefined();
        seen.set(k, g);
      }
    }
  });

  describe.each(grades)("grade %i", (grade) => {
    const table = kanjiByGrade[grade];

    it(`has ${KANJI_PER_GRADE[grade]} kanji`, () => {
      expect(Object.keys(table)).toHaveLength(KANJI_PER_GRADE[grade]);
    });

    it.each(Object.entries(table))("%s is well formed", (kanji, entry) => {
      expect(kanji).toMatch(KANJI);
      expect(entry.on.length + entry.kun.length).toBeGreaterThan(0);
      for (const r of entry.on) expect(r, "on readings are katakana").toMatch(ON);
      for (const r of entry.kun) expect(r, "kun readings are hiragana, - before okurigana").toMatch(KUN);
      const all = [...entry.on, ...entry.kun];
      expect(new Set(all).size, "no reading is listed twice").toBe(all.length);
      for (const r of entry.later ?? []) expect(all, "later readings come from on or kun").toContain(r);
      expect(new Set(entry.later).size).toBe(entry.later?.length ?? 0);
    });
  });
});
