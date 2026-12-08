import { describe, expect, it } from "vitest";
import { creditDojo, newDojoRound } from "../../src/app/dojoRound";
import { dojoRoom } from "../../src/content/dojo";
import { allReadingForms, availableGrades, bookKanji, kanjiByGrade, taughtReadings } from "../../src/content/kanji";

describe("dojo", () => {
  it("makes a fair board for every kanji", () => {
    for (const grade of availableGrades) {
      for (const kanji of bookKanji(grade)) {
        const entry = kanjiByGrade[grade][kanji];
        const room = dojoRoom(grade, kanji, [], 12, Math.random);
        const right = room.cells.filter(room.isCorrect);
        expect(right.length).toBe(Math.min(4, taughtReadings(kanji).length));
        expect(right.length).toBeGreaterThan(0);
        expect(new Set(right).size).toBe(right.length);
        expect(room.cells).toHaveLength(12);
        const own = allReadingForms(entry);
        for (const c of room.cells) if (!room.isCorrect(c)) expect(own.has(c)).toBe(false);
      }
    }
  });

  it("earns nothing after a wrong munch on a board", () => {
    const round = newDojoRound(1, ["火"], {});
    const bad = creditDojo(round, {}, [{ type: "munchBad", cell: "き" }], "2026-12-08");
    const after = creditDojo(bad.round, bad.book, [{ type: "munchGood", cell: "か", streak: 1 }], "2026-12-08");
    expect(after.book).toEqual({});
  });
});
