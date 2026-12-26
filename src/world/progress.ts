// What the game remembers between visits, saved in localStorage.
//
// The saved form carries a version number. When the format changes, bump
// VERSION and convert older saves in parse(); anything unreadable falls
// back to a fresh start rather than breaking the game.

import type { GameEvent } from "../game";
import { parseGear, STARTING_GEAR, type Gear } from "./gear";
import { markFound, type KanjiBook } from "./kanjiBook";

export interface Progress {
  /** Ids of the map rooms the player has cleared. */
  readonly cleared: readonly string[];
  /** The grades chosen for kanji and math rooms. */
  readonly grades: readonly number[];
  /** The best result in each map room and boss won since stars came in, by id. */
  readonly records: Readonly<Record<string, RoomRecord>>;
  /** The grades the Ink King has been beaten with, in order: each was
   *  selected for a win. The world map shows a lantern under each. */
  readonly inkKingGrades: readonly number[];
  /** The Kanji Book's stars, by kanji. */
  readonly kanji: KanjiBook;
  /** Kanji found or mastered but not looked at in the Kanji Book since.
   *  They leave the list when their grade's page is opened. */
  readonly newKanji: readonly string[];
  /** Whether the book has gained one since the dojo was last entered. */
  readonly dojoNews: boolean;
  /** The gear Leo has traded for, and what he is using. */
  readonly gear: Gear;
  /** How well each of the Number Mill's wheels has been turned, by id. */
  readonly wheels: WheelResults;
  /** How well each of the Word Bakery's words has been baked, by word. */
  readonly words: WordResults;
  /** How well each kanji has been built at the Kanji Workshop, by kanji. */
  readonly built: BuiltResults;
  /** What Leo has won at the 3D world's games. */
  readonly fun3d: Fun3d;
}

/** The 3D world's games for fun. None of it counts anywhere else. */
export interface Fun3d {
  /** Won at the Toy Shop. */
  readonly tickets: number;
  /** The most points in a round of Whack-a-Slime. */
  readonly whackBest: number;
  /** How many of each prize the claw machine has given, by prize. */
  readonly prizes: Readonly<Record<string, number>>;
  /** Games won against the computer. */
  readonly paddleWins: number;
  readonly hockeyWins: number;
}

export const NO_FUN: Fun3d = { tickets: 0, whackBest: 0, prizes: {}, paddleWins: 0, hockeyWins: 0 };

/** A wheel with every paddle lit is finished. One finished with every first
 *  answer right is golden, and stays golden. */
export type WheelResult = "finished" | "golden";
export type WheelResults = Readonly<Record<string, WheelResult>>;

/** A word made at the bakery is baked. One made on the first try, on any
 *  visit, is golden, and stays golden. */
export type WordResult = "baked" | "golden";
export type WordResults = Readonly<Record<string, WordResult>>;

/** A kanji made at the workshop is built. One made with no wrong part, on
 *  any visit, is golden, and stays golden. */
export type BuiltResult = "built" | "golden";
export type BuiltResults = Readonly<Record<string, BuiltResult>>;

/** The best a room has been played: the most stars, and the fastest win in
 *  whole seconds. They may come from different plays. */
export interface RoomRecord {
  readonly stars: number;
  readonly best: number;
}

/** The parts of localStorage this module uses, so tests can pass a fake. */
export type ProgressStorage = Pick<Storage, "getItem" | "setItem">;

const KEY = "legend-of-leo/progress";
/** Where saves lived when the game was called Kanji Muncher; still read so progress carries over. */
const OLD_KEY = "kanji-muncher/progress";
/** Version 2 added records, version 3 the grades the Ink King was beaten
 *  with, version 4 the Kanji Book, version 5 what is new in it, version 6
 *  Leo's gear, version 7 the Number Mill's wheels, version 8 the Word
 *  Bakery's loaves, version 9 the Kanji Workshop's kanji, and version 10
 *  what was won at the 3D world's games. Older saves load with none. */
const VERSION = 10;

export function freshProgress(defaultGrades: readonly number[]): Progress {
  return { cleared: [], grades: defaultGrades, records: {}, inkKingGrades: [], kanji: {}, newKanji: [], dojoNews: false, gear: STARTING_GEAR, wheels: {}, words: {}, built: {}, fun3d: NO_FUN };
}

/** Load saved progress, keeping only grades that still have data. */
export function loadProgress(
  storage: ProgressStorage | undefined,
  availableGrades: readonly number[],
): Progress {
  const fresh = freshProgress([availableGrades[0]]);
  let saved: unknown;
  try {
    saved = JSON.parse(storage?.getItem(KEY) ?? storage?.getItem(OLD_KEY) ?? "null");
  } catch {
    return fresh;
  }
  const p = parse(saved);
  if (!p) return fresh;
  const grades = p.grades.filter((g) => availableGrades.includes(g));
  return { ...p, grades: grades.length ? grades : fresh.grades };
}

function parse(saved: unknown): Progress | null {
  if (typeof saved !== "object" || saved === null) return null;
  const s = saved as Record<string, unknown>;
  const version = s.version as number;
  if (![1, 2, 3, 4, 5, 6, 7, 8, 9, VERSION].includes(version)) return null;
  const strings = (v: unknown) => Array.isArray(v) && v.every((x) => typeof x === "string");
  const numbers = (v: unknown) => Array.isArray(v) && v.every((x) => typeof x === "number");
  if (!strings(s.cleared) || !numbers(s.grades)) return null;
  const records = version === 1 ? {} : s.records;
  if (!isRecords(records)) return null;
  const inkKingGrades = version >= 3 ? s.inkKingGrades : [];
  if (!numbers(inkKingGrades)) return null;
  const kanji = version >= 4 ? s.kanji : {};
  if (!isBook(kanji)) return null;
  const newKanji = version >= 5 ? s.newKanji : [];
  const dojoNews = version >= 5 ? s.dojoNews : false;
  if (!strings(newKanji) || typeof dojoNews !== "boolean") return null;
  const gear = version >= 6 ? parseGear(s.gear) : STARTING_GEAR;
  if (!gear) return null;
  const wheels = version >= 7 ? s.wheels : {};
  if (!isWheels(wheels)) return null;
  const words = version >= 8 ? s.words : {};
  if (!isWords(words)) return null;
  const built = version >= 9 ? s.built : {};
  if (!isBuilt(built)) return null;
  const fun3d = version >= 10 ? s.fun3d : NO_FUN;
  if (!isFun3d(fun3d)) return null;
  return {
    cleared: s.cleared as string[],
    grades: s.grades as number[],
    records,
    inkKingGrades: inkKingGrades as number[],
    kanji,
    newKanji: newKanji as string[],
    dojoNews,
    gear,
    wheels,
    words,
    built,
    fun3d,
  };
}

function isRecords(v: unknown): v is Record<string, RoomRecord> {
  if (typeof v !== "object" || v === null || Array.isArray(v)) return false;
  return Object.values(v).every(
    (r) => typeof r === "object" && r !== null && typeof r.stars === "number" && typeof r.best === "number",
  );
}

function isWheels(v: unknown): v is WheelResults {
  if (typeof v !== "object" || v === null || Array.isArray(v)) return false;
  return Object.values(v).every((r) => r === "finished" || r === "golden");
}

function isWords(v: unknown): v is WordResults {
  if (typeof v !== "object" || v === null || Array.isArray(v)) return false;
  return Object.values(v).every((r) => r === "baked" || r === "golden");
}

function isBuilt(v: unknown): v is BuiltResults {
  if (typeof v !== "object" || v === null || Array.isArray(v)) return false;
  return Object.values(v).every((r) => r === "built" || r === "golden");
}

function isFun3d(v: unknown): v is Fun3d {
  if (typeof v !== "object" || v === null) return false;
  const f = v as Record<string, unknown>;
  const counts = [f.tickets, f.whackBest, f.paddleWins, f.hockeyWins];
  return counts.every((n) => typeof n === "number") && typeof f.prizes === "object" && f.prizes !== null && Object.values(f.prizes).every((n) => typeof n === "number");
}

function isBook(v: unknown): v is KanjiBook {
  if (typeof v !== "object" || v === null || Array.isArray(v)) return false;
  return Object.values(v).every(
    (r) =>
      typeof r === "object" &&
      r !== null &&
      (r.knownOn === null || typeof r.knownOn === "string") &&
      Array.isArray(r.lit) &&
      r.lit.every((x: unknown) => typeof x === "string"),
  );
}

/** Save progress. Fails quietly where storage is unavailable or full. */
export function saveProgress(storage: ProgressStorage | undefined, p: Progress): void {
  try {
    storage?.setItem(KEY, JSON.stringify({ version: VERSION, ...p }));
  } catch {
    // Private browsing or a full disk: the game still works, it just forgets.
  }
}

/** Progress with a won room's result kept: its stars and time (whole
 *  seconds) replace the record only where they are better. `newBest` says
 *  whether the time beat an earlier best; a first win or a tie does not. */
export function recordResult(
  p: Progress,
  roomId: string,
  stars: number,
  seconds: number,
): { progress: Progress; newBest: boolean } {
  const old = p.records[roomId];
  const record: RoomRecord = old
    ? { stars: Math.max(old.stars, stars), best: Math.min(old.best, seconds) }
    : { stars, best: seconds };
  return {
    progress: { ...p, records: { ...p.records, [roomId]: record } },
    newBest: old !== undefined && seconds < old.best,
  };
}

/** Progress after winning a map room or boss: cleared, with the run's stars
 *  and time (whole seconds) kept where they are better. A run that does not
 *  count for them (null), such as the Ink King's fight continued from a
 *  later phase, only marks it cleared. */
export function recordWin(
  p: Progress,
  roomId: string,
  run: { stars: number; seconds: number } | null,
): { progress: Progress; newBest: boolean } {
  const cleared = markCleared(p, roomId);
  return run ? recordResult(cleared, roomId, run.stars, run.seconds) : { progress: cleared, newBest: false };
}

/** Progress after beating the Ink King with these grades selected: each
 *  one joins the grades he has been beaten with. Returns the same object if
 *  they all had already. */
export function recordInkKingWin(p: Progress, grades: readonly number[]): Progress {
  const added = grades.filter((g) => !p.inkKingGrades.includes(g));
  return added.length ? { ...p, inkKingGrades: [...p.inkKingGrades, ...added].sort((a, b) => a - b) } : p;
}

/** Progress after finishing a wheel at the Number Mill. A golden wheel never
 *  turns back. Returns the same object if nothing changed. */
export function recordWheel(p: Progress, wheelId: string, result: WheelResult): Progress {
  const old = p.wheels[wheelId];
  return old === result || old === "golden" ? p : { ...p, wheels: { ...p.wheels, [wheelId]: result } };
}

/** Progress after baking a word at the Word Bakery. A golden loaf never
 *  turns back. Returns the same object if nothing changed. */
export function recordWord(p: Progress, word: string, result: WordResult): Progress {
  const old = p.words[word];
  return old === result || old === "golden" ? p : { ...p, words: { ...p.words, [word]: result } };
}

/** Progress after building a kanji at the Kanji Workshop. A golden kanji
 *  never turns back. Returns the same object if nothing changed. */
export function recordBuilt(p: Progress, kanji: string, result: BuiltResult): Progress {
  const old = p.built[kanji];
  return old === result || old === "golden" ? p : { ...p, built: { ...p.built, [kanji]: result } };
}

/** Progress with news for the dojo and its book: these kanji were just found
 *  or mastered. */
export function addBookNews(p: Progress, kanji: readonly string[]): Progress {
  if (!kanji.length) return p;
  return { ...p, newKanji: [...p.newKanji, ...kanji.filter((k) => !p.newKanji.includes(k))], dojoNews: true };
}

/** Progress after a game step in a kanji question, and the kanji it found:
 *  munching one correctly the first time, anywhere, puts it in the book.
 *  The same progress if it found none. */
export function recordFound(p: Progress, events: readonly GameEvent[]): { progress: Progress; found: string[] } {
  let book = p.kanji;
  const found: string[] = [];
  for (const e of events) {
    if (e.type !== "munchGood" || book[e.cell]) continue;
    book = markFound(book, e.cell);
    found.push(e.cell);
  }
  return { progress: found.length ? addBookNews({ ...p, kanji: book }, found) : p, found };
}

/** Progress after entering the dojo: it has no more news. */
export function enterDojo(p: Progress): Progress {
  return p.dojoNews ? { ...p, dojoNews: false } : p;
}

/** Progress after the book showed these kanji: none of them is new now. */
export function seeKanji(p: Progress, shown: readonly string[]): Progress {
  const newKanji = p.newKanji.filter((k) => !shown.includes(k));
  return newKanji.length === p.newKanji.length ? p : { ...p, newKanji };
}

/** Progress with a room marked cleared. Returns the same object if it already was. */
export function markCleared(p: Progress, roomId: string): Progress {
  return p.cleared.includes(roomId) ? p : { ...p, cleared: [...p.cleared, roomId] };
}
