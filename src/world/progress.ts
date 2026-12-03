// What the game remembers between visits, saved in localStorage.
//
// The saved form carries a version number. When the format changes, bump
// VERSION and convert older saves in parse(); anything unreadable falls
// back to a fresh start rather than breaking the game.

export interface Progress {
  /** Ids of the map rooms the player has cleared. */
  readonly cleared: readonly string[];
  /** The grades chosen for kanji rooms. */
  readonly grades: readonly number[];
}

/** The parts of localStorage this module uses, so tests can pass a fake. */
export type ProgressStorage = Pick<Storage, "getItem" | "setItem">;

const KEY = "legend-of-leo/progress";
/** Where saves lived when the game was called Kanji Muncher; still read so progress carries over. */
const OLD_KEY = "kanji-muncher/progress";
const VERSION = 1;

export function freshProgress(defaultGrades: readonly number[]): Progress {
  return { cleared: [], grades: defaultGrades };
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
  return { cleared: p.cleared, grades: grades.length ? grades : fresh.grades };
}

function parse(saved: unknown): Progress | null {
  if (typeof saved !== "object" || saved === null) return null;
  const s = saved as Record<string, unknown>;
  if (s.version !== VERSION) return null;
  const strings = (v: unknown) => Array.isArray(v) && v.every((x) => typeof x === "string");
  const numbers = (v: unknown) => Array.isArray(v) && v.every((x) => typeof x === "number");
  if (!strings(s.cleared) || !numbers(s.grades)) return null;
  return { cleared: s.cleared as string[], grades: s.grades as number[] };
}

/** Save progress. Fails quietly where storage is unavailable or full. */
export function saveProgress(storage: ProgressStorage | undefined, p: Progress): void {
  try {
    storage?.setItem(KEY, JSON.stringify({ version: VERSION, ...p }));
  } catch {
    // Private browsing or a full disk: the game still works, it just forgets.
  }
}

/** Progress with a room marked cleared. Returns the same object if it already was. */
export function markCleared(p: Progress, roomId: string): Progress {
  return p.cleared.includes(roomId) ? p : { ...p, cleared: [...p.cleared, roomId] };
}
