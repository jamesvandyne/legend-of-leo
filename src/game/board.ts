// Geometry of a room's grid. Cells are numbered 0..size-1, left to right,
// top to bottom. Each room has its own board; every function here is pure.

export interface Board {
  readonly cols: number;
  readonly rows: number;
}

/** The board every room uses. */
export const DEFAULT_BOARD: Board = { cols: 6, rows: 5 };

export type Dir = "up" | "down" | "left" | "right";

/** How many squares a board has. */
export const sizeOf = (b: Board) => b.cols * b.rows;

/** The four corners: top-left, top-right, bottom-left, bottom-right. */
export function corners(b: Board): number[] {
  const size = sizeOf(b);
  return [0, b.cols - 1, size - b.cols, size - 1];
}

/** Where Leo starts (top-left) and where the monster starts (bottom-right). */
export function startSquares(b: Board): { player: number; monster: number } {
  return { player: 0, monster: sizeOf(b) - 1 };
}

const col = (b: Board, i: number) => i % b.cols;
const row = (b: Board, i: number) => Math.floor(i / b.cols);

/** Steps between two cells, moving only up, down, left or right. */
export function distance(b: Board, from: number, to: number): number {
  return Math.abs(col(b, from) - col(b, to)) + Math.abs(row(b, from) - row(b, to));
}

/** The cell one step away in a direction, or null at the edge. */
export function neighbor(b: Board, i: number, dir: Dir): number | null {
  switch (dir) {
    case "up":
      return row(b, i) > 0 ? i - b.cols : null;
    case "down":
      return row(b, i) < b.rows - 1 ? i + b.cols : null;
    case "left":
      return col(b, i) > 0 ? i - 1 : null;
    case "right":
      return col(b, i) < b.cols - 1 ? i + 1 : null;
  }
}

/** The direction from a cell to one of its neighbors. */
export function dirBetween(b: Board, from: number, to: number): Dir {
  if (to === from - b.cols) return "up";
  if (to === from + b.cols) return "down";
  return to < from ? "left" : "right";
}

/** Cells one step away, in up, down, left, right order. Ties elsewhere are
 *  broken by this order, so keep it stable. */
export function neighbors(b: Board, i: number): number[] {
  const dirs: Dir[] = ["up", "down", "left", "right"];
  return dirs.map((d) => neighbor(b, i, d)).filter((n): n is number => n !== null);
}

/** The neighbor of `from` closest to `to` (first in neighbor order on ties). */
export function stepToward(b: Board, from: number, to: number): number {
  return closest(b, neighbors(b, from), to);
}

/** The corner farthest from a cell (first in corners() order on ties). */
export function farthestCorner(b: Board, from: number): number {
  return corners(b).sort((x, y) => distance(b, y, from) - distance(b, x, from))[0];
}

/** The candidate closest to a target (first in the given order on ties). */
export function closest(b: Board, candidates: readonly number[], target: number): number {
  return [...candidates].sort((x, y) => distance(b, x, target) - distance(b, y, target))[0];
}
