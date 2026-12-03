import { describe, expect, it } from "vitest";
import {
  loadProgress,
  markCleared,
  saveProgress,
  type ProgressStorage,
} from "../../src/world/progress";

function memoryStorage(initial: Record<string, string> = {}): ProgressStorage & { data: Record<string, string> } {
  const data = { ...initial };
  return { data, getItem: (k) => data[k] ?? null, setItem: (k, v) => void (data[k] = v) };
}

const KEY = "legend-of-leo/progress";

describe("progress", () => {
  it("starts fresh with the first available grade", () => {
    expect(loadProgress(memoryStorage(), [1, 2])).toEqual({ cleared: [], grades: [1] });
    expect(loadProgress(undefined, [1])).toEqual({ cleared: [], grades: [1] });
  });

  it("saves and loads", () => {
    const storage = memoryStorage();
    saveProgress(storage, { cleared: ["forest-1"], grades: [1, 2] });
    expect(JSON.parse(storage.data[KEY]).version).toBe(1);
    expect(loadProgress(storage, [1, 2])).toEqual({ cleared: ["forest-1"], grades: [1, 2] });
  });

  it("carries over a save from before the rename", () => {
    const old = JSON.stringify({ version: 1, cleared: ["forest-1"], grades: [2] });
    const storage = memoryStorage({ "kanji-muncher/progress": old });
    expect(loadProgress(storage, [1, 2])).toEqual({ cleared: ["forest-1"], grades: [2] });
    saveProgress(storage, { cleared: ["forest-1", "forest-2"], grades: [2] });
    expect(loadProgress(storage, [1, 2]).cleared).toEqual(["forest-1", "forest-2"]);
  });

  it("drops saved grades that no longer have data", () => {
    const storage = memoryStorage();
    saveProgress(storage, { cleared: [], grades: [2, 3] });
    expect(loadProgress(storage, [1, 2]).grades).toEqual([2]);
    expect(loadProgress(storage, [1]).grades).toEqual([1]);
  });

  it.each([
    ["not JSON", "{oops"],
    ["an unknown version", JSON.stringify({ version: 99, cleared: [], grades: [1] })],
    ["the wrong shape", JSON.stringify({ version: 1, cleared: "forest-1", grades: [1] })],
  ])("starts fresh when the save is %s", (_, raw) => {
    expect(loadProgress(memoryStorage({ [KEY]: raw }), [1])).toEqual({ cleared: [], grades: [1] });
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
    expect(() => saveProgress(broken, { cleared: [], grades: [1] })).not.toThrow();
    expect(loadProgress(broken, [1])).toEqual({ cleared: [], grades: [1] });
  });

  it("marks a room cleared once", () => {
    const p = markCleared({ cleared: [], grades: [1] }, "forest-1");
    expect(p.cleared).toEqual(["forest-1"]);
    expect(markCleared(p, "forest-1")).toBe(p);
  });
});
