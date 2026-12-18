// The Word Bakery's words: two kanji read together, such as 花火 (はなび).
// Every gradeN.json in this folder is picked up automatically. See README.md
// for the rules a word follows and where each was checked.

import { pick, shuffle, type Rng } from "../../rng";
import { kanjiByGrade, toHiragana, type KanjiEntry } from "../kanji";

export interface Word {
  /** Two kanji, such as 花火. */
  word: string;
  /** One part for each kanji, in hiragana: ["はな", "び"]. */
  reading: readonly [string, string];
  /** What it means, in English, as a noun: "fireworks", "a volcano". */
  en: string;
}

/** The words of each grade that has some. A word's grade is the higher grade of its kanji. */
export const wordsByGrade: Record<number, readonly Word[]> = Object.fromEntries(
  Object.entries(import.meta.glob<Word[]>("./grade*.json", { eager: true, import: "default" })).map(
    ([path, words]) => [Number(/grade(\d+)\.json$/.exec(path)![1]), words],
  ),
);

/** Grades that have words, in order. */
export const wordGrades: readonly number[] = Object.keys(wordsByGrade)
  .map(Number)
  .sort((a, b) => a - b);

/** How many buns are on the tray: the two right ones and four others. */
export const TRAY_SIZE = 6;

/** A word's whole reading, as the order asks for it. */
export const wordReading = (w: Word): string => w.reading.join("");

const VOICED: Record<string, string> = Object.fromEntries(
  [..."かきくけこさしすせそたちつてとはひふへほ"].map((c, i) => [c, "がぎぐげござじずぜぞだぢづでどばびぶべぼ"[i]]),
);
const P_SOUND: Record<string, string> = Object.fromEntries([..."はひふへほ"].map((c, i) => [c, "ぱぴぷぺぽ"[i]]));

/** How a reading may sound as the first part of a word: as it is, or with
 *  small っ for a last く, き, ち or つ (がく → がっ). */
function asFirst(form: string): string[] {
  return /[くきちつ]$/.test(form) ? [form, form.slice(0, -1) + "っ"] : [form];
}

/** How a reading may sound as the second part: as it is, voiced (ひ → び),
 *  or with a p-sound (はつ → ぱつ). */
function asSecond(form: string): string[] {
  const [first, rest] = [form[0], form.slice(1)];
  return [form, ...[VOICED[first], P_SOUND[first]].filter(Boolean).map((c) => c + rest)];
}

/** A kanji's readings in hiragana, whole and as kun stems without their
 *  okurigana, leaving out those not taught in elementary school unless `all`. */
function forms(entry: KanjiEntry, all: boolean): Set<string> {
  const later = new Set(all ? [] : (entry.later ?? []));
  const out = new Set<string>();
  for (const r of [...entry.on, ...entry.kun].filter((r) => !later.has(r))) {
    const [stem, okurigana] = toHiragana(r).split("-");
    out.add(stem);
    if (okurigana) out.add(stem + okurigana);
  }
  return out;
}

function entryOf(kanji: string): { entry: KanjiEntry; grade: number } | undefined {
  for (const [grade, table] of Object.entries(kanjiByGrade)) if (table[kanji]) return { entry: table[kanji], grade: Number(grade) };
  return undefined;
}

function reads(kanji: string, part: string, place: "first" | "second", all: boolean): boolean {
  const found = entryOf(kanji);
  if (!found) return false;
  const change = place === "first" ? asFirst : asSecond;
  return [...forms(found.entry, all)].some((f) => change(f).includes(part));
}

/** Whether buns `a` then `b` can be read as `reading`, by any of their
 *  readings, later ones too, with the sound changes words allow. */
export function readableAs(a: string, b: string, reading: string): boolean {
  for (let cut = 1; cut < reading.length; cut++)
    if (reads(a, reading.slice(0, cut), "first", true) && reads(b, reading.slice(cut), "second", true)) return true;
  return false;
}

/** What is wrong with a word listed in a grade's file, if anything. */
export function wordProblems(w: Word, grade: number): string[] {
  const kanji = [...w.word];
  if (kanji.length !== 2) return [`${w.word} is not two characters`];
  const found = kanji.map(entryOf);
  if (found.some((f) => !f)) return [`${w.word} has a character with no kanji data`];
  const problems: string[] = [];
  if (kanji[0] === kanji[1]) problems.push(`${w.word} has the same kanji twice`);
  const top = Math.max(...found.map((f) => f!.grade));
  if (top !== grade) problems.push(`${w.word} belongs in grade ${top}`);
  if (w.reading.length !== 2 || !w.reading.every((r) => /^[ぁ-ゖー]+$/.test(r)))
    problems.push(`${w.word} needs two parts of reading in hiragana`);
  else
    (["first", "second"] as const).forEach((place, i) => {
      if (!reads(kanji[i], w.reading[i], place, false))
        problems.push(`${kanji[i]} is not read ${w.reading[i]} in elementary school`);
    });
  return problems;
}

/** Whether no two buns on a tray, in either order, other than the word's own
 *  in its order, can be read as the word. */
function oneRightAnswer(w: Word, tray: readonly string[]): boolean {
  const reading = wordReading(w);
  return tray.every((a) =>
    tray.every((b) => a === b || (a === w.word[0] && b === w.word[1]) || !readableAs(a, b, reading)),
  );
}

/** The buns for an order of `w` from `grade`: its two kanji and four others
 *  of the grade, in a random order. Where it can, one of the others makes
 *  another of the grade's words with one of the right buns, so both have to
 *  be read. */
export function makeTray(w: Word, grade: number, rng: Rng): string[] {
  const right = [...w.word];
  const fits = (tray: readonly string[], k: string) => !tray.includes(k) && oneRightAnswer(w, [...tray, k]);
  const partners = (wordsByGrade[grade] ?? [])
    .filter((x) => x.word !== w.word && [...x.word].some((k) => right.includes(k)))
    .flatMap((x) => [...x.word])
    .filter((k) => fits(right, k));
  const tray = partners.length ? [...right, pick(rng, partners)] : [...right];
  for (const k of shuffle(Object.keys(kanjiByGrade[grade] ?? {}), rng)) {
    if (tray.length === TRAY_SIZE) break;
    if (fits(tray, k)) tray.push(k);
  }
  return shuffle(tray, rng);
}

/** What baking two buns made, for an order of `w`. */
export type BakeResult =
  | { kind: "right" }
  /** The right buns, the wrong way round. */
  | { kind: "swapped" }
  /** Another word from the lists; `swapped` if it is the right buns the wrong way round. */
  | { kind: "other"; word: Word; swapped: boolean }
  | { kind: "wrong" };

export function bakeResult(w: Word, buns: readonly [string, string]): BakeResult {
  const made = buns.join("");
  if (made === w.word) return { kind: "right" };
  const swapped = made === [...w.word].reverse().join("");
  const other = Object.values(wordsByGrade)
    .flat()
    .find((x) => x.word === made);
  if (other) return { kind: "other", word: other, swapped };
  return swapped ? { kind: "swapped" } : { kind: "wrong" };
}
