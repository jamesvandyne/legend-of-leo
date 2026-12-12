// The Kanji Book: what Leo has learned about each kanji, as up to three
// stars. ★ found it (munched correctly anywhere), ★★ know it (one of its
// readings right in the Dojo), ★★★ mastered (every reading taught in
// elementary school right in the Dojo on a later day than ★★). Stars are
// never taken away. Pure: readings and the day are passed in.

export interface KanjiRecord {
  /** The day (YYYY-MM-DD) a reading was first right in the Dojo, or null. */
  readonly knownOn: string | null;
  /** Readings got right in the Dojo on a day after `knownOn`. */
  readonly lit: readonly string[];
}

/** By kanji. A kanji with no record has not been found yet. */
export type KanjiBook = Readonly<Record<string, KanjiRecord>>;

export const MAX_STARS = 3;

/** A date as the player's calendar shows it, as YYYY-MM-DD. */
export function dayOf(date: Date): string {
  const two = (n: number) => (n < 10 ? `0${n}` : String(n));
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

export function kanjiStars(book: KanjiBook, kanji: string, readings: readonly string[]): number {
  const record = book[kanji];
  if (!record) return 0;
  if (record.knownOn === null) return 1;
  return readings.every((r) => record.lit.includes(r)) ? 3 : 2;
}

/** How many kanji are mastered: each is worth a coin at the shop. */
export function masteredCount(book: KanjiBook, readingsOf: (kanji: string) => readonly string[]): number {
  return Object.keys(book).filter((k) => kanjiStars(book, k, readingsOf(k)) === MAX_STARS).length;
}

/** The book with a kanji found. Returns the same object if it already was. */
export function markFound(book: KanjiBook, kanji: string): KanjiBook {
  return book[kanji] ? book : { ...book, [kanji]: { knownOn: null, lit: [] } };
}

/** The book after a reading was right in the Dojo on `day`. */
export function markReading(book: KanjiBook, kanji: string, reading: string, day: string): KanjiBook {
  const record = book[kanji] ?? { knownOn: null, lit: [] };
  if (record.knownOn === null) return { ...book, [kanji]: { ...record, knownOn: day } };
  if (day <= record.knownOn || record.lit.includes(reading)) return book;
  return { ...book, [kanji]: { ...record, lit: [...record.lit, reading] } };
}

/** The kanji to practise next, at most `count`: first those that can still
 *  earn a star today, fewest stars first, in a random order among equals. */
export function weakest(
  book: KanjiBook,
  kanji: readonly string[],
  readingsOf: (kanji: string) => readonly string[],
  day: string,
  count: number,
  rng: () => number,
): string[] {
  const rank = (k: string) => {
    const stars = kanjiStars(book, k, readingsOf(k));
    if (stars === 3) return 4;
    // Known today: nothing more to earn until tomorrow.
    return stars === 2 && book[k].knownOn! >= day ? 3 : stars;
  };
  return kanji
    .map((k) => ({ k, rank: rank(k), tie: rng() }))
    .sort((a, b) => a.rank - b.rank || a.tie - b.tie)
    .slice(0, count)
    .map((x) => x.k);
}
