// Geometry of a room's grid. Cells are numbered 0..size-1, left to right,
// top to bottom. Each room has its own board; every function here is pure.

export interface Board {
  readonly cols: number;
  readonly rows: number;
}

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

/** Extra cost, in steps, of walking onto a square next to the monster. */
const NEAR_COST = 2;

/** The next step of a walk from `from` to `to` that keeps clear of the
 *  monster: never through its square, and around the squares next to it
 *  when that costs less than two extra steps for each. With the monster out
 *  of the way this is the same step as stepToward(). Null when the only step
 *  left is onto the monster. `slides` says the step carries Leo one square
 *  further (off ice), which must not take him into the monster either. */
export function stepAround(
  b: Board,
  from: number,
  to: number,
  monster: number,
  slides = false,
): number | null {
  const near = neighbors(b, monster);
  const enterCost = (i: number) => (near.includes(i) ? 1 + NEAR_COST : 1);
  // The cost of the cheapest walk from each square to the target.
  const cost = new Array<number>(sizeOf(b)).fill(Infinity);
  cost[to] = 0;
  const todo = [to];
  while (todo.length) {
    todo.sort((x, y) => cost[x] - cost[y]);
    const cell = todo.shift()!;
    // No walk goes through the monster, though it may end where it is.
    if (cell === monster && cell !== to) continue;
    for (const n of neighbors(b, cell)) {
      const c = cost[cell] + enterCost(cell);
      if (c < cost[n]) {
        cost[n] = c;
        todo.push(n);
      }
    }
  }
  const total = (i: number) => enterCost(i) + cost[i];
  const options = neighbors(b, from).filter((n) => {
    if (n === monster) return n === to;
    return !slides || neighbor(b, n, dirBetween(b, from, n)) !== monster;
  });
  const best = options.sort((x, y) => total(x) - total(y))[0];
  return best === undefined || best === monster ? null : best;
}
