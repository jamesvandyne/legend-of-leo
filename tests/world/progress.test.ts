import { describe, expect, it } from "vitest";
import { STARTING_GEAR } from "../../src/world/gear";
import {
  addBookNews,
  enterDojo,
  freshProgress,
  loadProgress,
  NO_FUN,
  markCleared,
  recordFound,
  recordInkKingWin,
  recordResult,
  recordWheel,
  recordBuilt,
  recordWord,
  recordWin,
  saveProgress,
  seeKanji,
  type Progress,
  type ProgressStorage,
} from "../../src/world/progress";

function memoryStorage(initial: Record<string, string> = {}): ProgressStorage & { data: Record<string, string> } {
  const data = { ...initial };
  return { data, getItem: (k) => data[k] ?? null, setItem: (k, v) => void (data[k] = v) };
}

const KEY = "legend-of-leo/progress";

describe("progress", () => {
  it("starts fresh with the first available grade", () => {
    expect(loadProgress(memoryStorage(), [1, 2])).toEqual({ cleared: [], grades: [1], records: {}, inkKingGrades: [], kanji: {}, newKanji: [], dojoNews: false, gear: STARTING_GEAR, wheels: {}, words: {}, built: {}, fun3d: NO_FUN });
    expect(loadProgress(undefined, [1])).toEqual({ cleared: [], grades: [1], records: {}, inkKingGrades: [], kanji: {}, newKanji: [], dojoNews: false, gear: STARTING_GEAR, wheels: {}, words: {}, built: {}, fun3d: NO_FUN });
  });

  it("saves and loads", () => {
    const storage = memoryStorage();
    const p: Progress = {
      cleared: ["forest-1"],
      grades: [1, 2],
      records: { "forest-1": { stars: 2, best: 41 } },
      inkKingGrades: [2],
      kanji: { 火: { knownOn: "2026-12-08", lit: ["ひ"] } },
      newKanji: ["火"],
      dojoNews: true,
      gear: { ...STARTING_GEAR, owned: { ...STARTING_GEAR.owned, hat: ["ninja"] }, using: { ...STARTING_GEAR.using, hat: "ninja" } },
      wheels: { x6: "golden", "+8": "finished" },
      words: { 花火: "golden", 火山: "baked" },
      built: { 森: "golden", 休: "built" },
      fun3d: { tickets: 12, whackBest: 20, prizes: { duck: 2 }, paddleWins: 1, hockeyWins: 3 },
    };
    saveProgress(storage, p);
    expect(JSON.parse(storage.data[KEY]).version).toBe(10);
    expect(loadProgress(storage, [1, 2])).toEqual(p);
  });

  it("carries over a save from before the rename", () => {
    const old = JSON.stringify({ version: 1, cleared: ["forest-1"], grades: [2] });
    const storage = memoryStorage({ "kanji-muncher/progress": old });
    expect(loadProgress(storage, [1, 2])).toEqual({ cleared: ["forest-1"], grades: [2], records: {}, inkKingGrades: [], kanji: {}, newKanji: [], dojoNews: false, gear: STARTING_GEAR, wheels: {}, words: {}, built: {}, fun3d: NO_FUN });
    saveProgress(storage, { cleared: ["forest-1", "forest-2"], grades: [2], records: {}, inkKingGrades: [], kanji: {}, newKanji: [], dojoNews: false, gear: STARTING_GEAR, wheels: {}, words: {}, built: {}, fun3d: NO_FUN });
    expect(loadProgress(storage, [1, 2]).cleared).toEqual(["forest-1", "forest-2"]);
  });

  it("drops saved grades that no longer have data", () => {
    const storage = memoryStorage();
    saveProgress(storage, { cleared: [], grades: [2, 3], records: {}, inkKingGrades: [], kanji: {}, newKanji: [], dojoNews: false, gear: STARTING_GEAR, wheels: {}, words: {}, built: {}, fun3d: NO_FUN });
    expect(loadProgress(storage, [1, 2]).grades).toEqual([2]);
    expect(loadProgress(storage, [1]).grades).toEqual([1]);
  });

  it.each([
    ["not JSON", "{oops"],
    ["an unknown version", JSON.stringify({ version: 99, cleared: [], grades: [1] })],
    ["the wrong shape", JSON.stringify({ version: 1, cleared: "forest-1", grades: [1] })],
    ["records of the wrong shape", JSON.stringify({ version: 2, cleared: [], grades: [1], records: { a: { stars: "3" } } })],
  ])("starts fresh when the save is %s", (_, raw) => {
    expect(loadProgress(memoryStorage({ [KEY]: raw }), [1])).toEqual({ cleared: [], grades: [1], records: {}, inkKingGrades: [], kanji: {}, newKanji: [], dojoNews: false, gear: STARTING_GEAR, wheels: {}, words: {}, built: {}, fun3d: NO_FUN });
  });

  it("keeps working when storage throws", () => {
    const broken: ProgressStorage = {
      getItem: () => {
        throw new Error("denied");
      },
      setItem: () => {
        throw new Error("full");
      },
    };
    expect(() => saveProgress(broken, { cleared: [], grades: [1], records: {}, inkKingGrades: [], kanji: {}, newKanji: [], dojoNews: false, gear: STARTING_GEAR, wheels: {}, words: {}, built: {}, fun3d: NO_FUN })).not.toThrow();
    expect(loadProgress(broken, [1])).toEqual({ cleared: [], grades: [1], records: {}, inkKingGrades: [], kanji: {}, newKanji: [], dojoNews: false, gear: STARTING_GEAR, wheels: {}, words: {}, built: {}, fun3d: NO_FUN });
  });

  it("marks a room cleared once", () => {
    const p = markCleared({ cleared: [], grades: [1], records: {}, inkKingGrades: [], kanji: {}, newKanji: [], dojoNews: false, gear: STARTING_GEAR, wheels: {}, words: {}, built: {}, fun3d: NO_FUN }, "forest-1");
    expect(p.cleared).toEqual(["forest-1"]);
    expect(markCleared(p, "forest-1")).toBe(p);
  });

  it("upgrades a version 1 save, keeping every cleared room and boss", () => {
    const v1 = JSON.stringify({ version: 1, cleared: ["forest-1", "forest-boss"], grades: [1] });
    expect(loadProgress(memoryStorage({ [KEY]: v1 }), [1])).toEqual({
      cleared: ["forest-1", "forest-boss"],
      grades: [1],
      records: {},
      inkKingGrades: [],
      kanji: {},
      newKanji: [],
      dojoNews: false, gear: STARTING_GEAR, wheels: {}, words: {}, built: {}, fun3d: NO_FUN,
    });
  });

  it("upgrades a version 9 save with nothing won in the 3D world", () => {
    const { fun3d, ...old } = freshProgress([2]);
    void fun3d;
    const v9 = JSON.stringify({ version: 9, ...old });
    expect(loadProgress(memoryStorage({ [KEY]: v9 }), [2])).toEqual(freshProgress([2]));
  });

  it("upgrades a version 2 save with no Ink King grades, keeping its records", () => {
    const v2 = JSON.stringify({
      version: 2,
      cleared: ["ice-boss", "final-boss"],
      grades: [3],
      records: { "final-boss": { stars: 3, best: 200 } },
    });
    expect(loadProgress(memoryStorage({ [KEY]: v2 }), [3])).toEqual({
      cleared: ["ice-boss", "final-boss"],
      grades: [3],
      records: { "final-boss": { stars: 3, best: 200 } },
      inkKingGrades: [],
      kanji: {},
      newKanji: [],
      dojoNews: false, gear: STARTING_GEAR, wheels: {}, words: {}, built: {}, fun3d: NO_FUN,
    });
  });

  it("starts fresh from Ink King grades of the wrong shape", () => {
    const bad = JSON.stringify({ version: 3, cleared: ["a"], grades: [1], records: {}, inkKingGrades: ["2"] });
    expect(loadProgress(memoryStorage({ [KEY]: bad }), [1]).cleared).toEqual([]);
  });
});

describe("news in the Kanji Book", () => {
  const fresh: Progress = { cleared: [], grades: [1], records: {}, inkKingGrades: [], kanji: {}, newKanji: [], dojoNews: false, gear: STARTING_GEAR, wheels: {}, words: {}, built: {}, fun3d: NO_FUN };
  const munch = (cell: string) => ({ type: "munchGood", cell, streak: 1 }) as const;

  it("has each kanji the first time it is munched correctly, and the dojo too", () => {
    const { progress, found } = recordFound(fresh, [munch("森"), munch("森"), { type: "munchBad", cell: "林" }]);
    expect(found).toEqual(["森"]);
    expect(progress).toMatchObject({ kanji: { 森: { knownOn: null, lit: [] } }, newKanji: ["森"], dojoNews: true });
    const again = recordFound(progress, [munch("森")]);
    expect(again).toEqual({ progress, found: [] });
    expect(again.progress).toBe(progress);
  });

  it("leaves the dojo when it is entered, and the book when the grade's page is shown", () => {
    const p = enterDojo(recordFound(fresh, [munch("森"), munch("林")]).progress);
    expect(p).toMatchObject({ newKanji: ["森", "林"], dojoNews: false, gear: STARTING_GEAR, wheels: {}, words: {}, built: {}, fun3d: NO_FUN });
    const seen = seeKanji(p, ["林", "日"]);
    expect(seen.newKanji).toEqual(["森"]);
    expect(seeKanji(seen, ["林"])).toBe(seen);
    expect(enterDojo(seen)).toBe(seen);
  });

  it("has a mastered kanji once, even if it was not seen since it was found", () => {
    const p = addBookNews(fresh, ["森"]);
    expect(addBookNews(p, ["森"]).newKanji).toEqual(["森"]);
    expect(addBookNews(p, [])).toBe(p);
  });

  it("starts empty from a version 4 save, keeping its stars", () => {
    const { newKanji: _, dojoNews: __, ...rest } = fresh;
    const v4 = { version: 4, ...rest, cleared: ["a"], kanji: { 火: { knownOn: "2026-12-08", lit: ["ひ"] } } };
    expect(loadProgress(memoryStorage({ [KEY]: JSON.stringify(v4) }), [1])).toEqual({
      ...fresh,
      cleared: ["a"],
      kanji: v4.kanji,
    });
  });

  it.each([{ newKanji: "森" }, { dojoNews: 1 }])("starts fresh from news of the wrong shape: %j", (news) => {
    const raw = JSON.stringify({ version: 5, ...fresh, cleared: ["a"], ...news });
    expect(loadProgress(memoryStorage({ [KEY]: raw }), [1]).cleared).toEqual([]);
  });
});

describe("the Number Mill's wheels", () => {
  const fresh: Progress = { cleared: [], grades: [1], records: {}, inkKingGrades: [], kanji: {}, newKanji: [], dojoNews: false, gear: STARTING_GEAR, wheels: {}, words: {}, built: {}, fun3d: NO_FUN };

  it("are kept as finished, then golden, and never turn back", () => {
    const finished = recordWheel(fresh, "x6", "finished");
    expect(finished.wheels).toEqual({ x6: "finished" });
    expect(recordWheel(finished, "x6", "finished")).toBe(finished);
    const golden = recordWheel(finished, "x6", "golden");
    expect(golden.wheels).toEqual({ x6: "golden" });
    expect(recordWheel(golden, "x6", "finished")).toBe(golden);
    expect(recordWheel(golden, "/6", "golden").wheels).toEqual({ x6: "golden", "/6": "golden" });
  });

  it("change nothing else", () => {
    expect({ ...recordWheel(fresh, "x6", "golden"), wheels: {}, words: {}, built: {}, fun3d: NO_FUN }).toEqual(fresh);
  });

  it("start empty from a version 6 save, keeping its progress", () => {
    const { wheels: _, ...rest } = fresh;
    const gear = { ...STARTING_GEAR, owned: { ...STARTING_GEAR.owned, hat: ["ninja"] } };
    const v6 = { version: 6, ...rest, cleared: ["a"], newKanji: ["火"], gear, kanji: { 火: { knownOn: "2026-12-08", lit: ["ひ"] } } };
    expect(loadProgress(memoryStorage({ [KEY]: JSON.stringify(v6) }), [1])).toEqual({
      ...fresh,
      cleared: ["a"],
      newKanji: ["火"],
      gear,
      kanji: v6.kanji,
    });
  });

  it.each([{ wheels: { x6: "silver" } }, { wheels: ["x6"] }, { wheels: null }])("start fresh from the wrong shape: %j", (bad) => {
    const raw = JSON.stringify({ version: 7, ...fresh, cleared: ["a"], ...bad });
    expect(loadProgress(memoryStorage({ [KEY]: raw }), [1]).cleared).toEqual([]);
  });
});

describe("the Word Bakery's loaves", () => {
  const fresh: Progress = { cleared: [], grades: [1], records: {}, inkKingGrades: [], kanji: {}, newKanji: [], dojoNews: false, gear: STARTING_GEAR, wheels: {}, words: {}, built: {}, fun3d: NO_FUN };

  it("are kept as baked, then golden, and never turn back", () => {
    const baked = recordWord(fresh, "花火", "baked");
    expect(baked.words).toEqual({ 花火: "baked" });
    expect(recordWord(baked, "花火", "baked")).toBe(baked);
    const golden = recordWord(baked, "花火", "golden");
    expect(golden.words).toEqual({ 花火: "golden" });
    expect(recordWord(golden, "花火", "baked")).toBe(golden);
  });

  it("start empty from a version 7 save, keeping its wheels", () => {
    const { words: _, ...rest } = fresh;
    const v7 = { version: 7, ...rest, cleared: ["a"], wheels: { x6: "golden" } };
    expect(loadProgress(memoryStorage({ [KEY]: JSON.stringify(v7) }), [1])).toEqual({ ...fresh, cleared: ["a"], wheels: { x6: "golden" } });
  });

  it("are saved and loaded", () => {
    const storage = memoryStorage();
    saveProgress(storage, recordWord(fresh, "火山", "golden"));
    expect(loadProgress(storage, [1]).words).toEqual({ 火山: "golden" });
  });

  it.each([{ words: { 花火: "burnt" } }, { words: ["花火"] }, { words: null }])("start fresh from the wrong shape: %j", (bad) => {
    const raw = JSON.stringify({ version: 8, ...fresh, cleared: ["a"], ...bad });
    expect(loadProgress(memoryStorage({ [KEY]: raw }), [1]).cleared).toEqual([]);
  });
});

describe("the Kanji Workshop's kanji", () => {
  const fresh: Progress = { cleared: [], grades: [1], records: {}, inkKingGrades: [], kanji: {}, newKanji: [], dojoNews: false, gear: STARTING_GEAR, wheels: {}, words: {}, built: {}, fun3d: NO_FUN };

  it("are kept as built, then golden, and never turn back", () => {
    const built = recordBuilt(fresh, "森", "built");
    expect(built.built).toEqual({ 森: "built" });
    expect(recordBuilt(built, "森", "built")).toBe(built);
    const golden = recordBuilt(built, "森", "golden");
    expect(golden.built).toEqual({ 森: "golden" });
    expect(recordBuilt(golden, "森", "built")).toBe(golden);
  });

  it("start empty from a version 8 save, keeping its loaves", () => {
    const { built: _, ...rest } = fresh;
    const v8 = { version: 8, ...rest, cleared: ["a"], words: { 花火: "golden" } };
    expect(loadProgress(memoryStorage({ [KEY]: JSON.stringify(v8) }), [1])).toEqual({ ...fresh, cleared: ["a"], words: { 花火: "golden" } });
  });

  it.each([{ built: { 森: "wobbly" } }, { built: ["森"] }, { built: null }])("start fresh from the wrong shape: %j", (bad) => {
    const raw = JSON.stringify({ version: 9, ...fresh, cleared: ["a"], ...bad });
    expect(loadProgress(memoryStorage({ [KEY]: raw }), [1]).cleared).toEqual([]);
  });
});

describe("recordInkKingWin", () => {
  const fresh: Progress = { cleared: [], grades: [1], records: {}, inkKingGrades: [], kanji: {}, newKanji: [], dojoNews: false, gear: STARTING_GEAR, wheels: {}, words: {}, built: {}, fun3d: NO_FUN };

  it("adds each grade selected for the win, in order", () => {
    expect(recordInkKingWin(fresh, [3, 1]).inkKingGrades).toEqual([1, 3]);
    const later = recordInkKingWin(recordInkKingWin(fresh, [3]), [2, 3]);
    expect(later.inkKingGrades).toEqual([2, 3]);
  });

  it("changes nothing when every grade had won already", () => {
    const won = recordInkKingWin(fresh, [1, 2]);
    expect(recordInkKingWin(won, [2])).toBe(won);
  });
});

describe("recordResult", () => {
  const fresh: Progress = { cleared: [], grades: [1], records: {}, inkKingGrades: [], kanji: {}, newKanji: [], dojoNews: false, gear: STARTING_GEAR, wheels: {}, words: {}, built: {}, fun3d: NO_FUN };

  it("saves the first result without calling it a new best", () => {
    const r = recordResult(fresh, "forest-1", 2, 40);
    expect(r.progress.records["forest-1"]).toEqual({ stars: 2, best: 40 });
    expect(r.newBest).toBe(false);
  });

  it("calls a faster time a new best", () => {
    const first = recordResult(fresh, "forest-1", 2, 40).progress;
    const r = recordResult(first, "forest-1", 2, 39);
    expect(r.progress.records["forest-1"].best).toBe(39);
    expect(r.newBest).toBe(true);
  });

  it("never lowers the stars or worsens the best time, and a tie is not a new best", () => {
    const first = recordResult(fresh, "forest-1", 3, 40).progress;
    const slower = recordResult(first, "forest-1", 1, 55);
    expect(slower.progress.records["forest-1"]).toEqual({ stars: 3, best: 40 });
    expect(slower.newBest).toBe(false);
    expect(recordResult(first, "forest-1", 3, 40).newBest).toBe(false);
  });

  it("keeps the best stars and best time even when they come from different plays", () => {
    const first = recordResult(fresh, "forest-1", 1, 30).progress;
    expect(recordResult(first, "forest-1", 3, 50).progress.records["forest-1"]).toEqual({ stars: 3, best: 30 });
  });

  it("leaves other rooms alone and does not change the progress it was given", () => {
    const first = recordResult(fresh, "forest-1", 1, 30).progress;
    const second = recordResult(first, "forest-2", 3, 20).progress;
    expect(second.records["forest-1"]).toEqual({ stars: 1, best: 30 });
    expect(first.records["forest-2"]).toBeUndefined();
    expect(fresh.records).toEqual({});
  });
});

describe("recordWin", () => {
  const fresh: Progress = { cleared: [], grades: [1], records: {}, inkKingGrades: [], kanji: {}, newKanji: [], dojoNews: false, gear: STARTING_GEAR, wheels: {}, words: {}, built: {}, fun3d: NO_FUN };
  const beaten: Progress = {
    cleared: ["final-boss"],
    grades: [1],
    records: { "final-boss": { stars: 2, best: 300 } },
    inkKingGrades: [1],
    kanji: {},
    newKanji: [],
    dojoNews: false, gear: STARTING_GEAR, wheels: {}, words: {}, built: {}, fun3d: NO_FUN,
  };

  it("saves a full run as cleared with its stars and time", () => {
    const r = recordWin(fresh, "final-boss", { stars: 3, seconds: 250 });
    expect(r.progress.cleared).toEqual(["final-boss"]);
    expect(r.progress.records["final-boss"]).toEqual({ stars: 3, best: 250 });
    expect(recordWin(beaten, "final-boss", { stars: 3, seconds: 250 }).newBest).toBe(true);
  });

  it("saves a continued run as cleared only", () => {
    const r = recordWin(fresh, "final-boss", null);
    expect(r.progress.cleared).toEqual(["final-boss"]);
    expect(r.progress.records).toEqual({});
    expect(r.newBest).toBe(false);
  });

  it("never changes earlier stars or time for a continued run", () => {
    const r = recordWin(beaten, "final-boss", null);
    expect(r.progress).toEqual(beaten);
    expect(r.newBest).toBe(false);
  });
});
