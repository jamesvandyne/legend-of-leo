// Where speech bubbles go, so that all of them can be read.

export interface Bubble {
  /** The spot over the speaker's head, in pixels. */
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

const GAP = 6;

/** Whether bubbles have room beside each other. */
export const fitTogether = (bubbles: readonly Bubble[], width: number): boolean =>
  bubbles.reduce((sum, b) => sum + b.width + GAP, GAP) <= width;

/** The middle of each bubble's bottom edge: over its speaker, inside the
 *  picture, and side by side where two would touch. Give it only bubbles
 *  that fit: see `fitTogether`. */
export function placeBubbles(bubbles: readonly Bubble[], width: number): { x: number; y: number }[] {
  const inside = (b: Bubble, x: number) => Math.max(b.width / 2 + GAP, Math.min(width - b.width / 2 - GAP, x));
  const placed = bubbles.map((b) => ({ x: inside(b, b.x), y: Math.max(b.height + GAP, b.y) }));
  const order = bubbles.map((_, i) => i).sort((a, b) => bubbles[a].x - bubbles[b].x);
  for (let n = 1; n < order.length; n++) {
    const i = order[n - 1];
    const j = order[n];
    const [a, b] = [bubbles[i], bubbles[j]];
    const [left, right] = [placed[i], placed[j]];
    const apart = (a.width + b.width) / 2 + GAP;
    const touch = right.x - left.x < apart && left.y - a.height < right.y && right.y - b.height < left.y;
    if (!touch) continue;
    const push = (apart - (right.x - left.x)) / 2;
    left.x = inside(a, left.x - push);
    right.x = inside(b, left.x + apart);
    left.x = inside(a, right.x - apart);
  }
  return placed;
}
