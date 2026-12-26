// The claw machine: move the claw, drop it, and hope that it holds. The
// nearer the middle of a prize it closes, the better the chance. No DOM,
// and time and randomness are passed in.

import { pick, type Rng } from "../../rng";

export const BOX = {
  width: 480,
  height: 420,
  /** How wide the chute at the left is. */
  chute: 96,
  floor: 380,
};

export const PRIZE_KINDS = ["sophie", "dokka", "slimeKing", "leo", "bear", "duck", "slime", "star"] as const;
export type PrizeKind = (typeof PRIZE_KINDS)[number];

export interface Prize {
  readonly id: number;
  readonly kind: PrizeKind;
  /** Its middle. */
  readonly x: number;
  readonly y: number;
  readonly vx: number;
  readonly vy: number;
  /** Half its size. */
  readonly radius: number;
  /** How it lies, in radians. */
  readonly tilt: number;
  /** Let go over the chute: it's Leo's. */
  readonly won: boolean;
}

/** What the claw is doing. Leo moves it while it waits. */
export type ClawStage = "waiting" | "down" | "closing" | "up" | "carrying" | "letting go";

export interface ClawState {
  readonly stage: ClawStage;
  readonly x: number;
  readonly y: number;
  /** From 0, closed, to 1. */
  readonly open: number;
  readonly prizes: readonly Prize[];
  /** The id of the prize in the claw. */
  readonly held: number | null;
  /** How high the claw gets before the prize slips, or null if it holds. */
  readonly slipsAt: number | null;
  readonly nextId: number;
}

export interface ClawInput {
  /** -1 is left and 1 is right. */
  readonly push: number;
  readonly drop: boolean;
}

export type ClawEvent =
  | { readonly type: "dropped" }
  | { readonly type: "gripped"; readonly kind: PrizeKind }
  /** The claw closed on nothing. */
  | { readonly type: "missed" }
  | { readonly type: "slipped"; readonly kind: PrizeKind }
  | { readonly type: "won"; readonly kind: PrizeKind };

/** The claw's height while it waits, and how far its tips hang below. */
const TOP = 56;
const TIPS = 44;
export const CLAW_LEFT = BOX.chute / 2;
export const CLAW_RIGHT = BOX.width - 40;
/** Pixels a second. */
const SIDE_SPEED = 170;
const DOWN_SPEED = 150;
const UP_SPEED = 110;
const GRAVITY = 900;
/** The most prizes there is room for, and when more are dropped in. */
const FULL = 9;
const LOW = 8;
/** Prizes move the same however fast the screen is. */
const LONGEST_STEP = 1 / 60;

const RADIUS: Partial<Record<PrizeKind, number>> = { slimeKing: 36, duck: 26, star: 26 };

/** The chance that the claw holds a prize it closes on `off` from its
 *  middle, where 1 is its edge. */
export const holdChance = (off: number): number => Math.max(0.25, 0.9 - off * 0.9);

function newPrize(id: number, x: number, y: number, rng: Rng): Prize {
  const kind = pick(rng, PRIZE_KINDS);
  return { id, kind, x, y, vx: 0, vy: 0, radius: RADIUS[kind] ?? 30, tilt: (rng() - 0.5) * 0.6, won: false };
}

export function newClawGame(rng: Rng): ClawState {
  const prizes = Array.from({ length: FULL }, (_, i) =>
    newPrize(i, BOX.chute + 50 + (i % 5) * 72 + rng() * 10, BOX.floor - 40 - Math.floor(i / 5) * 60, rng),
  );
  return { stage: "waiting", x: BOX.width - 60, y: TOP, open: 1, prizes, held: null, slipsAt: null, nextId: FULL };
}

/** The game `seconds` later. */
export function stepClaw(state: ClawState, input: ClawInput, seconds: number, rng: Rng): { state: ClawState; events: ClawEvent[] } {
  const events: ClawEvent[] = [];
  const emit = (e: ClawEvent) => void events.push(e);
  let now = state;
  if (input.drop && now.stage === "waiting") {
    now = { ...now, stage: "down" };
    emit({ type: "dropped" });
  }
  const steps = Math.ceil(seconds / LONGEST_STEP);
  const step = seconds / steps;
  for (let i = 0; i < steps; i++) now = topUp(movePrizes(moveClaw(now, input.push, step, emit, rng), step, emit), step, rng);
  return { state: now, events };
}

function moveClaw(state: ClawState, push: number, seconds: number, emit: (e: ClawEvent) => void, rng: Rng): ClawState {
  const { x, y, open, prizes } = state;
  switch (state.stage) {
    case "waiting":
      return { ...state, open: 1, x: Math.max(CLAW_LEFT, Math.min(CLAW_RIGHT, x + Math.sign(push) * SIDE_SPEED * seconds)) };
    case "down": {
      const lower = y + DOWN_SPEED * seconds;
      const tips = lower + TIPS;
      const touches = prizes.some((p) => Math.abs(p.x - x) < p.radius * 0.9 && tips > p.y - p.radius * 0.7);
      return { ...state, y: lower, stage: touches || tips > BOX.floor - 6 ? "closing" : "down" };
    }
    case "closing": {
      const closed = Math.max(0, open - seconds * 2.5);
      return closed > 0 ? { ...state, open: closed } : grip({ ...state, open: 0, stage: "up" }, emit, rng);
    }
    case "up": {
      const higher = Math.max(TOP, y - UP_SPEED * seconds);
      const held = prizes.find((p) => p.id === state.held);
      if (held && state.slipsAt !== null && higher < state.slipsAt) {
        emit({ type: "slipped", kind: held.kind });
        return { ...change(state, held.id, { vy: -30 }), y: higher, held: null, slipsAt: null };
      }
      return { ...state, y: higher, stage: higher > TOP ? "up" : held ? "carrying" : "waiting" };
    }
    case "carrying": {
      const across = Math.max(CLAW_LEFT, x - SIDE_SPEED * seconds);
      return { ...state, x: across, stage: across > CLAW_LEFT ? "carrying" : "letting go" };
    }
    case "letting go": {
      const opened = Math.min(1, open + seconds * 3);
      const dropped = opened > 0.5 && state.held !== null ? { ...change(state, state.held, { vy: 40, won: true }), held: null } : state;
      return { ...dropped, open: opened, stage: opened < 1 ? "letting go" : "waiting" };
    }
  }
}

const change = (state: ClawState, id: number, more: Partial<Prize>): ClawState => ({
  ...state,
  prizes: state.prizes.map((p) => (p.id === id ? { ...p, ...more } : p)),
});

/** Close on the nearest prize, and decide whether it will hold. */
function grip(state: ClawState, emit: (e: ClawEvent) => void, rng: Rng): ClawState {
  const away = (p: Prize) => Math.hypot(p.x - state.x, p.y - (state.y + TIPS + 6));
  const inReach = state.prizes.filter((p) => !p.won && away(p) < p.radius + 16).sort((a, b) => away(a) - away(b));
  if (!inReach.length) {
    emit({ type: "missed" });
    return state;
  }
  const [prize] = inReach;
  emit({ type: "gripped", kind: prize.kind });
  const holds = rng() < holdChance(Math.abs(prize.x - state.x) / prize.radius);
  // Always well before the top, where it would be carried off.
  const slipsAt = TOP + 40 + rng() * (BOX.floor - TOP - 120);
  return { ...state, held: prize.id, slipsAt: holds ? null : slipsAt };
}

/** Prizes fall, stop at the floor and walls, and push each other aside. */
function movePrizes(state: ClawState, seconds: number, emit: (e: ClawEvent) => void): ClawState {
  const slowing = Math.pow(0.96, seconds * 60);
  const moved = state.prizes.map((p) => {
    if (p.id === state.held) return { ...p, x: state.x, y: state.y + TIPS + p.radius * 0.55, vx: 0, vy: 0 };
    let { x, y, vx, vy } = p;
    vy += GRAVITY * seconds;
    x += vx * seconds;
    y += vy * seconds;
    vx *= slowing;
    const left = (p.won ? 8 : BOX.chute + 8) + p.radius;
    const right = (p.won ? BOX.chute : BOX.width) - 8 - p.radius;
    const floor = (p.won ? BOX.height + 80 : BOX.floor) - p.radius;
    if (y > floor) {
      y = floor;
      vy *= -0.2;
      vx *= 0.8;
    }
    if (x < left) {
      x = left;
      vx = Math.abs(vx) * 0.3;
    }
    if (x > right) {
      x = right;
      vx = -Math.abs(vx) * 0.3;
    }
    return { ...p, x, y, vx, vy };
  });

  // Three times over, so a pile settles.
  for (let round = 0; round < 3; round++)
    for (let i = 0; i < moved.length; i++)
      for (let j = i + 1; j < moved.length; j++) pushApart(moved[i], moved[j], state.held);

  const gone = moved.filter((p) => p.won && p.y > BOX.height + 20);
  for (const p of gone) emit({ type: "won", kind: p.kind });
  return { ...state, prizes: gone.length ? moved.filter((p) => !gone.includes(p)) : moved };
}

type Moving = { -readonly [K in keyof Prize]: Prize[K] };

function pushApart(a: Moving, b: Moving, held: number | null) {
  if (a.won !== b.won) return;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const apart = Math.hypot(dx, dy) || 1;
  const over = a.radius + b.radius - apart;
  if (over <= 0) return;
  const nx = dx / apart;
  const ny = dy / apart;
  // The one in the claw stays there.
  const share = a.id === held ? 0 : b.id === held ? 1 : 0.5;
  a.x -= nx * over * share;
  a.y -= ny * over * share;
  b.x += nx * over * (1 - share);
  b.y += ny * over * (1 - share);
  // Whichever is on top has landed.
  if (a.id !== held && ny > 0.5) a.vy = Math.min(a.vy, 0);
  if (b.id !== held && ny < -0.5) b.vy = Math.min(b.vy, 0);
}

/** Drop another prize in when there are few, about two a second. */
function topUp(state: ClawState, seconds: number, rng: Rng): ClawState {
  if (state.stage !== "waiting" || state.prizes.filter((p) => !p.won).length >= LOW || rng() >= seconds * 2) return state;
  const x = BOX.chute + 60 + rng() * (BOX.width - BOX.chute - 120);
  return { ...state, prizes: [...state.prizes, newPrize(state.nextId, x, -40, rng)], nextId: state.nextId + 1 };
}
