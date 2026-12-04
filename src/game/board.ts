// Geometry of the room grid. Cells are numbered 0..SIZE-1, left to right,
// top to bottom. Every function here is pure.

export const COLS = 6;
export const ROWS = 5;
export const SIZE = COLS * ROWS;
export const CORNERS: readonly number[] = [0, COLS - 1, SIZE - COLS, SIZE - 1];

export type Dir = "up" | "down" | "left" | "right";

const col = (i: number) => i % COLS;
const row = (i: number) => Math.floor(i / COLS);

/** Steps between two cells, moving only up, down, left or right. */
export function distance(a: number, b: number): number {
  return Math.abs(col(a) - col(b)) + Math.abs(row(a) - row(b));
}

/** The cell one step away in a direction, or null at the edge. */
export function neighbor(i: number, dir: Dir): number | null {
  switch (dir) {
    case "up":
      return row(i) > 0 ? i - COLS : null;
    case "down":
      return row(i) < ROWS - 1 ? i + COLS : null;
    case "left":
      return col(i) > 0 ? i - 1 : null;
    case "right":
      return col(i) < COLS - 1 ? i + 1 : null;
  }
}

/** The direction from a cell to one of its neighbors. */
export function dirBetween(from: number, to: number): Dir {
  if (to === from - COLS) return "up";
  if (to === from + COLS) return "down";
  return to < from ? "left" : "right";
}

/** Cells one step away, in up, down, left, right order. Ties elsewhere are
 *  broken by this order, so keep it stable. */
export function neighbors(i: number): number[] {
  const dirs: Dir[] = ["up", "down", "left", "right"];
  return dirs.map((d) => neighbor(i, d)).filter((n): n is number => n !== null);
}

/** The neighbor of `from` closest to `to` (first in neighbor order on ties). */
export function stepToward(from: number, to: number): number {
  return closest(neighbors(from), to);
}

/** The corner farthest from a cell (first in CORNERS order on ties). */
export function farthestCorner(from: number): number {
  return [...CORNERS].sort((a, b) => distance(b, from) - distance(a, from))[0];
}

/** The candidate closest to a target (first in the given order on ties). */
export function closest(candidates: readonly number[], target: number): number {
  return [...candidates].sort((a, b) => distance(a, target) - distance(b, target))[0];
}
