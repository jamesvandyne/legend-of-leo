// What the game remembers between visits, saved in localStorage.
//
// The saved form carries a version number. When the format changes, bump
// VERSION and convert older saves in parse(); anything unreadable falls
// back to a fresh start rather than breaking the game.

import type { KanjiBook } from "./kanjiBook";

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
}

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
 *  with, and version 4 the Kanji Book. Older saves load with none. */
const VERSION = 4;

export function freshProgress(defaultGrades: readonly number[]): Progress {
  return { cleared: [], grades: defaultGrades, records: {}, inkKingGrades: [], kanji: {} };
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
  if (version !== 1 && version !== 2 && version !== 3 && version !== VERSION) return null;
  const strings = (v: unknown) => Array.isArray(v) && v.every((x) => typeof x === "string");
  const numbers = (v: unknown) => Array.isArray(v) && v.every((x) => typeof x === "number");
  if (!strings(s.cleared) || !numbers(s.grades)) return null;
  const records = version === 1 ? {} : s.records;
  if (!isRecords(records)) return null;
  const inkKingGrades = version >= 3 ? s.inkKingGrades : [];
  if (!numbers(inkKingGrades)) return null;
  const kanji = version === VERSION ? s.kanji : {};
  if (!isBook(kanji)) return null;
  return { cleared: s.cleared as string[], grades: s.grades as number[], records, inkKingGrades: inkKingGrades as number[], kanji };
}

function isRecords(v: unknown): v is Record<string, RoomRecord> {
  if (typeof v !== "object" || v === null || Array.isArray(v)) return false;
  return Object.values(v).every(
    (r) => typeof r === "object" && r !== null && typeof r.stars === "number" && typeof r.best === "number",
  );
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

/** Progress with a room marked cleared. Returns the same object if it already was. */
export function markCleared(p: Progress, roomId: string): Progress {
  return p.cleared.includes(roomId) ? p : { ...p, cleared: [...p.cleared, roomId] };
}
