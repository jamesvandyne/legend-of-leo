// Kanji readings by school grade, and the reading rooms they make.
//
// Data files are keyed by kanji and follow the jōyō kanji table: on
// readings in katakana, kun readings in hiragana with "-" before the
// okurigana (い-きる). `later` lists readings not taught in elementary
// school. See README.md in this folder for the format and its sources.

export interface KanjiEntry {
  on: string[];
  kun: string[];
  later?: string[];
}

export type KanjiTable = Record<string, KanjiEntry>;

/** Kanji data for each grade that has some. Every gradeN.json in this
 *  folder is picked up automatically, so adding a grade is adding its file. */
export const kanjiByGrade: Record<number, KanjiTable> = Object.fromEntries(
  Object.entries(
    import.meta.glob<KanjiTable>("./grade*.json", { eager: true, import: "default" }),
  ).map(([path, table]) => [Number(/grade(\d+)\.json$/.exec(path)![1]), table]),
);

/** Grades that have kanji data, in order. */
export const availableGrades: readonly number[] = Object.keys(kanjiByGrade)
  .map(Number)
  .sort((a, b) => a - b);

/** A reading a room can ask for, with the kanji for each square. */
export interface ReadingRoom {
  /** In hiragana, as shown to the player. */
  reading: string;
  /** Kanji with this reading, taught by the highest selected grade. */
  correct: string[];
  /** Kanji with no form of this reading at all, safe as wrong answers. */
  wrong: string[];
}

/** A reading needs at least this many kanji to make a room. */
export const MIN_CORRECT = 2;

const KATAKANA_TO_HIRAGANA = 0x60;

export function toHiragana(s: string): string {
  return s.replace(/[ァ-ヶ]/g, (c) =>
    String.fromCharCode(c.charCodeAt(0) - KATAKANA_TO_HIRAGANA),
  );
}

/** Readings a room may ask for: taught readings without okurigana, and
 *  not ending in small tsu (like ジッ, which only appears before another sound). */
export function askableReadings(entry: KanjiEntry): string[] {
  const later = new Set(entry.later ?? []);
  return [...entry.on, ...entry.kun]
    .filter((r) => !later.has(r) && !r.includes("-") && !r.endsWith("ッ") && !r.endsWith("っ"))
    .map(toHiragana);
}

/** The readings of a kanji taught in elementary school, in hiragana, with
 *  okurigana written out (さげる for さ-げる): on readings first, as the
 *  table lists them. Empty for a kanji with no data. */
export function taughtReadings(kanji: string): string[] {
  const entry = Object.values(kanjiByGrade).find((table) => table[kanji])?.[kanji];
  if (!entry) return [];
  const later = new Set(entry.later ?? []);
  const readings = [...entry.on, ...entry.kun].filter((r) => !later.has(r)).map((r) => toHiragana(r).replace("-", ""));
  return [...new Set(readings)];
}

/** Every way a kanji can be read, in hiragana: whole readings, kun stems
 *  without okurigana (い for い-きる) and later readings. A kanji with any
 *  of these must never be a wrong answer for that reading. */
export function allReadingForms(entry: KanjiEntry): Set<string> {
  const forms = new Set<string>();
  for (const r of [...entry.on, ...entry.kun]) {
    const [stem, okurigana] = toHiragana(r).split("-");
    forms.add(stem);
    if (okurigana) forms.add(stem + okurigana);
  }
  return forms;
}

/**
 * The reading rooms for a set of selected grades. Kanji come from the
 * selected grades only; a room accepts readings taught up to the highest
 * selected grade, which for now is every elementary (non-`later`) reading
 * of those kanji.
 */
export function readingRooms(grades: readonly number[]): ReadingRoom[] {
  const pool = grades.flatMap((g) => Object.entries(kanjiByGrade[g] ?? {}));
  const correct = new Map<string, string[]>();
  for (const [kanji, entry] of pool) {
    for (const reading of askableReadings(entry)) {
      const list = correct.get(reading) ?? [];
      if (!list.includes(kanji)) list.push(kanji);
      correct.set(reading, list);
    }
  }
  const forms = new Map(pool.map(([kanji, entry]) => [kanji, allReadingForms(entry)]));
  return [...correct]
    .filter(([, kanji]) => kanji.length >= MIN_CORRECT)
    .map(([reading, kanji]) => ({
      reading,
      correct: kanji,
      wrong: pool.map(([k]) => k).filter((k) => !forms.get(k)!.has(reading)),
    }));
}

/** The kanji of a grade that can earn stars in the Kanji Book: those with a
 *  taught reading. A few, such as 岐 (in 岐阜), have none. */
export function bookKanji(grade: number): string[] {
  return Object.keys(kanjiByGrade[grade] ?? {}).filter((k) => taughtReadings(k).length > 0);
}
