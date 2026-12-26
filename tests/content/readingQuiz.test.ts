import { describe, expect, it } from "vitest";
import { allReadingForms, bookKanji, kanjiByGrade, taughtReadings } from "../../src/content/kanji";
import { readingQuiz } from "../../src/content/readingQuiz";
import { seededRng } from "../../src/world3d/rules/noise";

describe("a reading quiz", () => {
  it.each([1, 2, 3, 4, 5, 6])("has one right answer of four in grade %i", (grade) => {
    const rng = seededRng(grade);
    for (const kanji of bookKanji(grade)) {
      const { answer, choices } = readingQuiz(kanji, rng);
      const own = allReadingForms(kanjiByGrade[grade][kanji]);
      expect(new Set(choices).size).toBe(4);
      expect(taughtReadings(kanji)).toContain(answer);
      expect(choices.filter((c) => own.has(c))).toEqual([answer]);
    }
  });
});
