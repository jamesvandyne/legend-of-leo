import { describe, expect, it } from "vitest";
import {
  MIN_CORRECT,
  allReadingForms,
  askableReadings,
  availableGrades,
  kanjiByGrade,
  readingRooms,
  taughtReadings,
  toHiragana,
} from "../../src/content/kanji";
import { readingsText } from "../../src/content/kinds/kanjiReading";

describe("reading helpers", () => {
  it("lists a kanji's taught readings in hiragana, okurigana written out and later readings left out", () => {
    expect(taughtReadings("雨")).toEqual(["う", "あめ", "あま"]);
    expect(taughtReadings("音")).toEqual(["おん", "おと", "ね"]);
    expect(taughtReadings("下")).not.toContain("もと");
    expect(taughtReadings("下")).toContain("さげる");
    expect(taughtReadings("x")).toEqual([]);
  });

  it("shows the first few readings of a kanji after a room", () => {
    expect(readingsText("雨")).toBe("う・あめ・あま");
    expect(readingsText("下")).toBe("か・げ・した・しも…");
  });

  it("converts katakana on readings to hiragana", () => {
    expect(toHiragana("ショウ")).toBe("しょう");
    expect(toHiragana("ひと")).toBe("ひと");
  });

  it("asks only taught readings without okurigana or a trailing small tsu", () => {
    expect(askableReadings({ on: ["ジュウ", "ジッ"], kun: ["とお", "と"] })).toEqual([
      "じゅう",
      "とお",
      "と",
    ]);
    expect(askableReadings({ on: ["セイ"], kun: ["い-きる", "き"], later: ["き"] })).toEqual(["せい"]);
  });

  it("knows every form of a reading, including stems and later readings", () => {
    const forms = allReadingForms({ on: ["セイ"], kun: ["い-きる", "き"], later: ["き"] });
    expect([...forms].sort()).toEqual(["い", "いきる", "き", "せい"]);
  });
});

// Every grade on its own, and all grades together.
const gradeSets = [...availableGrades.map((g) => [g]), [...availableGrades]];

describe.each(gradeSets.map((g) => [g]))("reading rooms for grades %j", (grades) => {
  const rooms = readingRooms(grades);
  const entry = (kanji: string) =>
    grades.map((g) => kanjiByGrade[g][kanji]).find((e) => e !== undefined)!;

  it("exist", () => {
    expect(rooms.length).toBeGreaterThan(0);
  });

  it.each(rooms.map((r) => [r.reading, r]))("「%s」 follows the reading rules", (_, room) => {
    expect(room.correct.length).toBeGreaterThanOrEqual(MIN_CORRECT);
    for (const k of room.correct) expect(askableReadings(entry(k))).toContain(room.reading);
    // Distractors must never also be correct, in any form of the reading.
    for (const k of room.wrong) expect(allReadingForms(entry(k))).not.toContain(room.reading);
  });
});

describe("grade 1 rooms", () => {
  const room = (reading: string) => readingRooms([1]).find((r) => r.reading === reading)!;

  it("keep the rooms of the original prototype, with 糸 now in し", () => {
    expect(room("か").correct.sort()).toEqual([..."下火花日"].sort());
    expect(room("し").correct.sort()).toEqual([..."四子糸"].sort());
    expect(room("き").correct.sort()).toEqual([..."木気"].sort());
    expect(room("せい").correct.sort()).toEqual([..."正生青"].sort());
    expect(room("しょう").correct.sort()).toEqual([..."小正生"].sort());
    expect(room("こう").correct.sort()).toEqual([..."口校"].sort());
    expect(room("ひ").correct.sort()).toEqual([..."日火"].sort());
  });

  it("leave out kanji whose matching reading is taught later, as answers and as distractors", () => {
    expect(room("き").correct).not.toContain("生");
    expect(room("き").wrong).not.toContain("生");
    expect(room("しょう").wrong).not.toContain("青");
    expect(room("しょう").wrong).not.toContain("上");
    expect(room("こ").wrong).not.toContain("木");
  });

  it("never use a kanji as a distractor when a kun stem matches", () => {
    expect(room("う").wrong).not.toContain("生"); // う-まれる
  });
});
