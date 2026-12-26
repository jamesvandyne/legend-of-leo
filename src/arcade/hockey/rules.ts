// Air hockey, seen from above: two mallets and a puck, first to 7 goals.
// The harder a mallet moves, the harder the puck goes. No DOM, and time and
// randomness are passed in.

import type { Rng } from "../../rng";
import { addPoint, winnerOf, type Level, type MatchOptions, type Score, type Side } from "../match";

export const TABLE = { width: 400, height: 600, goal: 150, edge: 6 };
export const PUCK = 15;
export const MALLET = 27;

const MIDDLE = TABLE.width / 2;
const HALFWAY = TABLE.height / 2;
/** How far from a wall the middle of the puck stops, and of a mallet. */
const PUCK_IN = TABLE.edge + PUCK;
const MALLET_IN = TABLE.edge + MALLET;
/** How far from the middle the puck fits into a goal. */
const MOUTH = TABLE.goal / 2 - PUCK * 0.3;
const TOUCHING = PUCK + MALLET;
const HOME = 70;

/** Pixels a second. */
const MALLET_SPEED = 900;
const PUCK_SPEED = 950;
const COMPUTER_SPEED: Record<Level, number> = { easy: 260, normal: 420, hard: 620 };
/** How much of the way across the computer follows the puck while it waits. */
const COMPUTER_FOLLOWS: Record<Level, number> = { easy: 0.5, normal: 0.65, hard: 0.8 };
/** How far to either side it goes while it waits. On Hard it stays in front
 *  of its goal. */
const COMPUTER_GUARDS: Record<Level, number> = { easy: 200, normal: 200, hard: 45 };
/** How much speed is left after a second, and after a wall. */
const GLIDE = 0.72;
const BOUNCE = 0.9;
/** How far ahead of the mallet the keys pull it. */
const KEY_REACH = 60;
const START_PAUSE = 0.6;
const GOAL_PAUSE = 0.9;
/** The air pushes a slow puck away from the walls, or into the goal it lies
 *  in, so it never rests where no mallet can get behind it. */
const SLOW = 45;
const NEAR_WALL = 70;
const AIR = 90;
/** A softer touch than this is not a hit. */
const TAP = 25;
/** How much speed a puck squeezed against a wall keeps, each step. */
const SQUEEZED = 0.5;
const LONGEST_STEP = 1 / 240;

export interface Mallet {
  readonly x: number;
  readonly y: number;
  /** Where it is going. */
  readonly toX: number;
  readonly toY: number;
}

export interface HockeyState extends MatchOptions {
  readonly puck: { readonly x: number; readonly y: number; readonly vx: number; readonly vy: number };
  /** The bottom one, who is Leo or player 1, then the top one. */
  readonly mallets: readonly [Mallet, Mallet];
  readonly score: Score;
  /** Seconds until the puck may move. */
  readonly pause: number;
  readonly over: boolean;
}

/** What one player asks for. */
export interface HockeyMove {
  /** The keys, each from -1 to 1. */
  readonly x: number;
  readonly y: number;
  /** Where a finger or the mouse is. */
  readonly to?: { readonly x: number; readonly y: number };
}

export type HockeyInput = readonly [HockeyMove, HockeyMove];

export type HockeyEvent =
  | { readonly type: "wall" }
  /** `speed` is the puck's after it, in pixels a second, up to 950. */
  | { readonly type: "hit"; readonly side: Side; readonly speed: number }
  | { readonly type: "goal"; readonly side: Side }
  | { readonly type: "over"; readonly winner: Side };

const malletAt = (y: number): Mallet => ({ x: MIDDLE, y, toX: MIDDLE, toY: y });
const still = (y: number) => ({ x: MIDDLE, y, vx: 0, vy: 0 });

export function newHockeyGame({ players, level }: MatchOptions): HockeyState {
  return {
    players,
    level,
    puck: still(TABLE.height * 0.62),
    mallets: [malletAt(TABLE.height - HOME), malletAt(HOME)],
    score: [0, 0],
    pause: START_PAUSE,
    over: false,
  };
}

const between = (low: number, n: number, high: number) => Math.max(low, Math.min(high, n));

/** The nearest spot in its own half. */
const inHalf = (side: Side, x: number, y: number) => ({
  x: between(MALLET_IN, x, TABLE.width - MALLET_IN),
  y: side === 0 ? between(HALFWAY + MALLET, y, TABLE.height - MALLET_IN) : between(MALLET_IN, y, HALFWAY - MALLET),
});

/** The game `seconds` later. */
export function stepHockey(
  state: HockeyState,
  input: HockeyInput,
  seconds: number,
  rng: Rng,
): { state: HockeyState; events: HockeyEvent[] } {
  const events: HockeyEvent[] = [];
  const bottom = steer(state.mallets[0], input[0]);
  const top = state.players === 2 ? steer(state.mallets[1], input[1]) : computer(state);
  const speeds = [MALLET_SPEED, state.players === 2 ? MALLET_SPEED : COMPUTER_SPEED[state.level]];
  // Each mallet slides evenly to where it gets to by the end, so that a slow
  // hand pushes softly however often the screen is drawn.
  const slides = [bottom, top].map((m, i) => {
    const far = Math.hypot(m.toX - m.x, m.toY - m.y);
    const part = far ? Math.min(1, (speeds[i] * seconds) / far) : 0;
    const end = inHalf(i as Side, m.x + (m.toX - m.x) * part, m.y + (m.toY - m.y) * part);
    return { vx: (end.x - m.x) / seconds, vy: (end.y - m.y) / seconds };
  });

  let now: HockeyState = { ...state, mallets: [bottom, top] };
  const steps = Math.ceil(seconds / LONGEST_STEP);
  const step = seconds / steps;
  for (let i = 0; i < steps; i++) {
    const [a, b] = now.mallets.map((m, side) => ({
      ...m,
      ...inHalf(side as Side, m.x + slides[side].vx * step, m.y + slides[side].vy * step),
    }));
    now = { ...now, mallets: [a, b] };
    if (now.over) continue;
    if (now.pause > 0) now = { ...now, pause: now.pause - step };
    else now = movePuck(now, slides, step, (e) => void events.push(e), rng);
  }
  return { state: now, events };
}

function steer(mallet: Mallet, { x, y, to }: HockeyMove): Mallet {
  if (x || y) return { ...mallet, toX: mallet.x + x * KEY_REACH, toY: mallet.y + y * KEY_REACH };
  return to ? { ...mallet, toX: to.x, toY: to.y } : mallet;
}

/** The computer goes for a puck in its half that isn't racing away, and
 *  otherwise guards its goal. It steps aside for a slow one behind it, so
 *  the air can bring it out. */
function computer({ puck, mallets, level }: HockeyState): Mallet {
  const me = mallets[1];
  if (puck.y <= me.y - 10 && Math.hypot(puck.vx, puck.vy) < 2 * SLOW)
    return { ...me, toX: puck.x + (puck.x < MIDDLE ? 90 : -90), toY: HOME };
  const near = puck.y < HALFWAY + 20 && (puck.vy < 120 || puck.y < me.y + 40);
  const guard = between(-COMPUTER_GUARDS[level], (puck.x - MIDDLE) * COMPUTER_FOLLOWS[level], COMPUTER_GUARDS[level]);
  return near && puck.y > me.y - 10
    ? { ...me, toX: puck.x + (puck.x - MIDDLE) * 0.15, toY: puck.y - MALLET * 0.6 }
    : { ...me, toX: MIDDLE + guard, toY: HOME };
}

interface Moving {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

function movePuck(
  state: HockeyState,
  slides: readonly { vx: number; vy: number }[],
  seconds: number,
  emit: (e: HockeyEvent) => void,
  rng: Rng,
): HockeyState {
  const puck: Moving = { ...state.puck };
  puck.x += puck.vx * seconds;
  puck.y += puck.vy * seconds;
  if (stopAtWalls(puck)) emit({ type: "wall" });

  const mallets = state.mallets.map((m, i) => {
    const side = i as Side;
    const dx = puck.x - m.x;
    const dy = puck.y - m.y;
    const apart = Math.hypot(dx, dy);
    if (apart >= TOUCHING) return m;
    const nx = apart ? dx / apart : 0;
    const ny = apart ? dy / apart : side === 0 ? -1 : 1;
    puck.x = m.x + nx * TOUCHING;
    puck.y = m.y + ny * TOUCHING;
    const closing = (puck.vx - slides[side].vx) * nx + (puck.vy - slides[side].vy) * ny;
    if (closing < 0) {
      puck.vx -= 1.9 * closing * nx;
      puck.vy -= 1.9 * closing * ny;
      slowTo(puck, PUCK_SPEED);
      if (closing < -TAP) emit({ type: "hit", side, speed: Math.hypot(puck.vx, puck.vy) });
    }
    if (!stopAtWalls(puck)) return m;
    // The puck is against a wall, so the mallet is what gives way.
    const back = Math.hypot(puck.x - m.x, puck.y - m.y) || 1;
    if (back >= TOUCHING) return m;
    puck.vx *= SQUEEZED;
    puck.vy *= SQUEEZED;
    return { ...m, ...inHalf(side, puck.x - ((puck.x - m.x) / back) * TOUCHING, puck.y - ((puck.y - m.y) / back) * TOUCHING) };
  }) as [Mallet, Mallet];

  const left = Math.pow(GLIDE, seconds);
  puck.vx *= left;
  puck.vy *= left;
  if (Math.hypot(puck.vx, puck.vy) < SLOW) blow(puck, seconds, rng);

  const moved = { ...state, mallets, puck };
  if (puck.y < -PUCK) return goal(moved, 0, emit);
  if (puck.y > TABLE.height + PUCK) return goal(moved, 1, emit);
  return moved;
}

function slowTo(puck: Moving, most: number) {
  const speed = Math.hypot(puck.vx, puck.vy);
  if (speed <= most) return;
  puck.vx *= most / speed;
  puck.vy *= most / speed;
}

/** Keep the puck on the table, bouncing. Whether it touched a wall. */
function stopAtWalls(puck: Moving): boolean {
  const { x, y } = puck;
  // In a goal's mouth, its posts are the walls.
  const inMouth = (y < PUCK_IN || y > TABLE.height - PUCK_IN) && Math.abs(x - MIDDLE) < MOUTH + 4;
  const side = inMouth ? MIDDLE - MOUTH : PUCK_IN;
  puck.x = between(side, x, TABLE.width - side);
  if (!inMouth) puck.y = between(PUCK_IN, y, TABLE.height - PUCK_IN);
  if (puck.x !== x) puck.vx = Math.sign(puck.x - x) * Math.abs(puck.vx) * BOUNCE;
  if (puck.y !== y) puck.vy = Math.sign(puck.y - y) * Math.abs(puck.vy) * BOUNCE;
  return puck.x !== x || puck.y !== y;
}

function blow(puck: Moving, seconds: number, rng: Rng) {
  const push = AIR * seconds;
  const { x, y } = puck;
  if (y < PUCK_IN) puck.vy -= push;
  else if (y > TABLE.height - PUCK_IN) puck.vy += push;
  else {
    if (x < NEAR_WALL) puck.vx += push;
    if (x > TABLE.width - NEAR_WALL) puck.vx -= push;
    if (y < NEAR_WALL) puck.vy += push;
    if (y > TABLE.height - NEAR_WALL) puck.vy -= push;
    // Resting right on the line, it goes to one half or the other.
    if (Math.abs(y - HALFWAY) < 4 && Math.hypot(puck.vx, puck.vy) < 8) puck.vy += rng() < 0.5 ? -40 : 40;
  }
}

function goal(state: HockeyState, side: Side, emit: (e: HockeyEvent) => void): HockeyState {
  const score = addPoint(state.score, side);
  const winner = winnerOf(score);
  emit({ type: "goal", side });
  if (winner !== null) emit({ type: "over", winner });
  // The next puck is for whoever let it in.
  return { ...state, score, over: winner !== null, pause: GOAL_PAUSE, puck: still(TABLE.height * (side === 0 ? 0.38 : 0.62)) };
}
