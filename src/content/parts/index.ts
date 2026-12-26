// The Kanji Workshop's kanji: each split into two or three parts a child can
// see, with where each part goes. Every gradeN.json in this folder is picked
// up automatically. See README.md for the rules and where each split was
// checked.

import { shuffle, type Rng } from "../../rng";
import type { Bilingual } from "../../text";
import { strings } from "../../text/strings";
import { kanjiByGrade, taughtReadings } from "../kanji";

/** How the parts sit in the kanji's frame. */
export type Layout = "side" | "stack" | "tri" | "box" | "gate";

/** A kanji to build. */
export interface Build {
  kanji: string;
  grade: number;
  layout: Layout;
  /** The parts in writing order, one for each gap. */
  parts: readonly string[];
  /** A taught reading, with okurigana written out: やすむ. */
  reading: string;
  /** What it means, in English. */
  en: string;
  /** Where another kanji has the same reading: a word with this kanji as a
   *  blank, such as 学□, and how the word is read. */
  word?: string;
  wordReading?: string;
}

type Entry = Omit<Build, "kanji" | "grade">;

/** The kanji of each grade that has some, in the order of their files. */
export const buildsByGrade: Record<number, readonly Build[]> = Object.fromEntries(
  Object.entries(import.meta.glob<Record<string, Entry>>("./grade*.json", { eager: true, import: "default" })).map(
    ([path, entries]) => {
      const grade = Number(/grade(\d+)\.json$/.exec(path)![1]);
      return [grade, Object.entries(entries).map(([kanji, e]) => ({ kanji, grade, ...e }))];
    },
  ),
);

/** Grades that have kanji to build, in order. */
export const partGrades: readonly number[] = Object.keys(buildsByGrade)
  .map(Number)
  .sort((a, b) => a - b);

/** The kanji that can be built from these grades, lowest grade first. */
export function buildsFor(grades: readonly number[]): Build[] {
  return partGrades.filter((g) => grades.includes(g)).flatMap((g) => buildsByGrade[g]);
}

/** How many parts are on the bench. */
export const BENCH_SIZE = 6;

const GAPS: Record<Layout, readonly Bilingual[]> = {
  side: [strings.gapLeft, strings.gapRight],
  stack: [strings.gapTop, strings.gapBottom],
  tri: [strings.gapTop, strings.gapBottomLeft, strings.gapBottomRight],
  box: [strings.gapAround, strings.gapInside],
  gate: [strings.gapAround, strings.gapInside],
};

/** Where each gap of a layout is, in writing order. */
export const gapNames = (layout: Layout): readonly Bilingual[] => GAPS[layout];

/** Parts that look nearly the same: kept off the same bench in grade 1. */
export const LOOKALIKES: readonly (readonly string[])[] = [
  ["日", "目", "白"],
  ["土", "士"],
  ["八", "入", "人"],
  ["大", "犬", "太"],
  ["力", "刀"],
  ["己", "已", "巳"],
  ["口", "囗"],
];

const allKanji = () => Object.values(kanjiByGrade).flatMap((table) => Object.keys(table));

/** Whether another kanji in the game's data has this plan's reading, so
 *  the plan needs an example word to say which is meant. */
export function needsWord(b: Build): boolean {
  return allKanji().some((k) => k !== b.kanji && taughtReadings(k).includes(b.reading));
}

/** What is wrong with a kanji listed in a grade's file, if anything. */
export function buildProblems(b: Build): string[] {
  const problems: string[] = [];
  if (!kanjiByGrade[b.grade]?.[b.kanji]) problems.push(`${b.kanji} is not a grade ${b.grade} kanji`);
  if (!taughtReadings(b.kanji).includes(b.reading)) problems.push(`${b.kanji} is not read ${b.reading} in elementary school`);
  if (b.parts.length !== GAPS[b.layout].length) problems.push(`${b.kanji} needs ${GAPS[b.layout].length} parts`);
  if (needsWord(b)) {
    if (!b.word || [...b.word].filter((c) => c === "□").length !== 1) problems.push(`${b.kanji} needs an example word with one □`);
    if (!b.wordReading) problems.push(`${b.kanji} needs its example word's reading`);
  }
  return problems;
}

const all = () => Object.values(buildsByGrade).flat();

/** Whether this part, in this gap of the plan with the rest right, would
 *  build another kanji with the plan's reading. */
function makesAnother(b: Build, gap: number, part: string): boolean {
  const parts = b.parts.map((p, i) => (i === gap ? part : p)).join();
  return all().some((o) => o !== b && o.layout === b.layout && o.reading === b.reading && o.parts.join() === parts);
}

/** The parts for a plan: its own, and others from kanji up to its grade,
 *  in a random order. No other part could build another kanji with the
 *  plan's reading, and in grade 1 none looks nearly like one of its own. */
export function makeBench(b: Build, rng: Rng): string[] {
  const own = [...new Set(b.parts)];
  const twins = b.grade === 1 ? LOOKALIKES.filter((g) => own.some((p) => g.includes(p))).flat() : [];
  const pool = [
    ...new Set(
      all()
        .filter((o) => o.grade <= b.grade)
        .flatMap((o) => o.parts),
    ),
  ].filter((p) => !own.includes(p) && !twins.includes(p) && !b.parts.some((_, gap) => makesAnother(b, gap, p)));
  return shuffle([...own, ...shuffle(pool, rng).slice(0, BENCH_SIZE - own.length)], rng);
}
