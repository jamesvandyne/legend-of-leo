import { describe, expect, it } from "vitest";
import {
  loadProgress,
  markCleared,
  recordInkKingWin,
  recordResult,
  recordWin,
  saveProgress,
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
    expect(loadProgress(memoryStorage(), [1, 2])).toEqual({ cleared: [], grades: [1], records: {}, inkKingGrades: [], kanji: {} });
    expect(loadProgress(undefined, [1])).toEqual({ cleared: [], grades: [1], records: {}, inkKingGrades: [], kanji: {} });
  });

  it("saves and loads", () => {
    const storage = memoryStorage();
    const p: Progress = {
      cleared: ["forest-1"],
      grades: [1, 2],
      records: { "forest-1": { stars: 2, best: 41 } },
      inkKingGrades: [2],
      kanji: { 火: { knownOn: "2026-12-08", lit: ["ひ"] } },
    };
    saveProgress(storage, p);
    expect(JSON.parse(storage.data[KEY]).version).toBe(4);
    expect(loadProgress(storage, [1, 2])).toEqual(p);
  });

  it("carries over a save from before the rename", () => {
    const old = JSON.stringify({ version: 1, cleared: ["forest-1"], grades: [2] });
    const storage = memoryStorage({ "kanji-muncher/progress": old });
    expect(loadProgress(storage, [1, 2])).toEqual({ cleared: ["forest-1"], grades: [2], records: {}, inkKingGrades: [], kanji: {} });
    saveProgress(storage, { cleared: ["forest-1", "forest-2"], grades: [2], records: {}, inkKingGrades: [], kanji: {} });
    expect(loadProgress(storage, [1, 2]).cleared).toEqual(["forest-1", "forest-2"]);
  });

  it("drops saved grades that no longer have data", () => {
    const storage = memoryStorage();
    saveProgress(storage, { cleared: [], grades: [2, 3], records: {}, inkKingGrades: [], kanji: {} });
    expect(loadProgress(storage, [1, 2]).grades).toEqual([2]);
    expect(loadProgress(storage, [1]).grades).toEqual([1]);
  });

  it.each([
    ["not JSON", "{oops"],
    ["an unknown version", JSON.stringify({ version: 99, cleared: [], grades: [1] })],
    ["the wrong shape", JSON.stringify({ version: 1, cleared: "forest-1", grades: [1] })],
    ["records of the wrong shape", JSON.stringify({ version: 2, cleared: [], grades: [1], records: { a: { stars: "3" } } })],
  ])("starts fresh when the save is %s", (_, raw) => {
    expect(loadProgress(memoryStorage({ [KEY]: raw }), [1])).toEqual({ cleared: [], grades: [1], records: {}, inkKingGrades: [], kanji: {} });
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
    expect(() => saveProgress(broken, { cleared: [], grades: [1], records: {}, inkKingGrades: [], kanji: {} })).not.toThrow();
    expect(loadProgress(broken, [1])).toEqual({ cleared: [], grades: [1], records: {}, inkKingGrades: [], kanji: {} });
  });

  it("marks a room cleared once", () => {
    const p = markCleared({ cleared: [], grades: [1], records: {}, inkKingGrades: [], kanji: {} }, "forest-1");
    expect(p.cleared).toEqual(["forest-1"]);
    expect(markCleared(p, "forest-1")).toBe(p);
  });

  it("upgrades a version 1 save, keeping every cleared room and boss", () => {
    const v1 = JSON.stringify({ version: 1, cleared: ["forest-1", "forest-boss"], grades: [1] });
    expect(loadProgress(memoryStorage({ [KEY]: v1 }), [1])).toEqual({
      cleared: ["forest-1", "forest-boss"],
      grades: [1],
      records: {},
      inkKingGrades: [], kanji: {},
    });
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
      inkKingGrades: [], kanji: {},
    });
  });

  it("starts fresh from Ink King grades of the wrong shape", () => {
    const bad = JSON.stringify({ version: 3, cleared: ["a"], grades: [1], records: {}, inkKingGrades: ["2"] });
    expect(loadProgress(memoryStorage({ [KEY]: bad }), [1]).cleared).toEqual([]);
  });
});

describe("recordInkKingWin", () => {
  const fresh: Progress = { cleared: [], grades: [1], records: {}, inkKingGrades: [], kanji: {} };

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
  const fresh: Progress = { cleared: [], grades: [1], records: {}, inkKingGrades: [], kanji: {} };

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
  const fresh: Progress = { cleared: [], grades: [1], records: {}, inkKingGrades: [], kanji: {} };
  const beaten: Progress = {
    cleared: ["final-boss"],
    grades: [1],
    records: { "final-boss": { stars: 2, best: 300 } },
    inkKingGrades: [1],
    kanji: {},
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
