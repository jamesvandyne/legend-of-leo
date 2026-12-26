import { describe, expect, it } from "vitest";
import {
  BENCH_SIZE,
  buildProblems,
  buildsByGrade,
  buildsFor,
  gapNames,
  LOOKALIKES,
  makeBench,
  needsWord,
  partGrades,
  type Build,
} from "../../src/content/parts";

/** A repeatable stand-in for Math.random. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2 ** 31;
    return s / 2 ** 31;
  };
}

const all = Object.values(buildsByGrade).flat();
const build = (k: string) => all.find((b) => b.kanji === k)!;

describe("the workshop's kanji", () => {
  it("has kanji for every grade", () => {
    expect(partGrades).toEqual([1, 2, 3, 4, 5, 6]);
    expect(buildsByGrade[1].length).toBeGreaterThanOrEqual(5);
  });

  it.each(all.map((b) => [b.kanji, b] as const))("%s follows the rules", (_, b) => {
    expect(buildProblems(b)).toEqual([]);
  });

  it("gives each gap a name, in writing order", () => {
    expect(gapNames("tri").map((g) => g.en.strings.join(""))).toEqual(["top", "bottom left", "bottom right"]);
    expect(gapNames("box")).toHaveLength(2);
    expect(gapNames("gate")).toHaveLength(2);
  });

  it("lists the kanji of the selected grades, lowest grade first", () => {
    expect(buildsFor([2, 1])).toEqual([...buildsByGrade[1], ...buildsByGrade[2]]);
    expect(buildsFor([2]).every((b) => b.grade === 2)).toBe(true);
    expect(buildsFor([7])).toEqual([]);
  });
});

describe("build problems", () => {
  const ok: Build = { kanji: "休", grade: 1, layout: "side", parts: ["亻", "木"], reading: "やすむ", en: "to rest" };

  it("finds none in a good kanji", () => {
    expect(buildProblems(ok)).toEqual([]);
  });

  it("wants the kanji in its grade's data", () => {
    expect(buildProblems({ ...ok, grade: 2 })).not.toEqual([]);
  });

  it("wants a taught reading, with okurigana", () => {
    expect(buildProblems({ ...ok, reading: "やす" })).not.toEqual([]);
    expect(buildProblems({ ...build("音"), reading: "いん" })).not.toEqual([]);
  });

  it("wants as many parts as the layout has gaps", () => {
    expect(buildProblems({ ...ok, parts: ["亻", "木", "木"] })).not.toEqual([]);
    expect(buildProblems({ ...build("森"), parts: ["木", "木"] })).not.toEqual([]);
  });

  it("wants an example word with one blank when another kanji has the reading", () => {
    expect(needsWord(build("校"))).toBe(true);
    expect(needsWord(ok)).toBe(false);
    const { word: _, wordReading: __, ...bare } = build("校");
    expect(buildProblems(bare)).not.toEqual([]);
    expect(buildProblems({ ...build("校"), word: "学校" })).not.toEqual([]);
    expect(buildProblems({ ...build("校"), wordReading: undefined })).not.toEqual([]);
  });
});

describe("a bench", () => {
  it.each(all.map((b) => [b.kanji, b] as const))("for %s has every right part and only one way to build it", (_, b) => {
    const rng = seeded(b.kanji.charCodeAt(0));
    for (let i = 0; i < 30; i++) {
      const bench = makeBench(b, rng);
      expect(bench).toHaveLength(BENCH_SIZE);
      expect(new Set(bench).size).toBe(BENCH_SIZE);
      for (const p of b.parts) expect(bench).toContain(p);
      // No other part, put in any one gap, builds another kanji with this reading.
      for (const [gap] of b.parts.entries())
        for (const p of bench.filter((x) => x !== b.parts[gap])) {
          const parts = b.parts.map((x, j) => (j === gap ? p : x));
          const other = all.find((o) => o.layout === b.layout && o.reading === b.reading && o.parts.join() === parts.join());
          expect(other, `${p} in gap ${gap} of ${b.kanji}`).toBeUndefined();
        }
    }
  });

  it("takes the other parts from kanji up to the plan's grade", () => {
    const grade1 = new Set(buildsByGrade[1].flatMap((b) => b.parts));
    for (let i = 0; i < 20; i++) expect(makeBench(build("林"), Math.random).every((p) => grade1.has(p))).toBe(true);
  });

  it("keeps look-alike parts off a grade 1 bench", () => {
    for (let i = 0; i < 50; i++) {
      const b = build("早");
      const bench = makeBench(b, Math.random);
      for (const group of LOOKALIKES)
        if (b.parts.some((p) => group.includes(p)))
          expect(bench.filter((p) => group.includes(p) && !b.parts.includes(p))).toEqual([]);
    }
  });
});
