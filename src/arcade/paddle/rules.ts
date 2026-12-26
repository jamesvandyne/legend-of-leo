// Paddle Ball: two paddles, one ball, first to 7. Each hit makes the ball
// faster, and the edge of a paddle sends it off at an angle. No DOM, and
// time and randomness are passed in.

import type { Rng } from "../../rng";
import { addPoint, winnerOf, type Level, type MatchOptions, type Score, type Side } from "../match";

export const TABLE = { width: 640, height: 400 };
export const PADDLE = { width: 10, height: 70, inset: 18 };
/** Half the ball's size, and how far a paddle reaches past its ends. */
const BALL = 8;
/** Pixels a second. */
const PADDLE_SPEED = 380;
const SERVE_SPEED = 260;
const TOP_SPEED = 720;
const FASTER = 1.06;
/** How fast the computer's paddle moves. */
const COMPUTER_SPEED: Record<Level, number> = { easy: 170, normal: 250, hard: 360 };
/** How far off the ball it wanders. */
const COMPUTER_SWAY: Record<Level, number> = { easy: 28, normal: 28, hard: 0 };
/** Short enough that the ball can't pass through a paddle in one go. */
const LONGEST_STEP = 1 / 100;

export interface PaddleState extends MatchOptions {
  /** The height of the middle of each paddle: left, then right. */
  readonly paddles: readonly [number, number];
  readonly ball: { readonly x: number; readonly y: number; readonly vx: number; readonly vy: number };
  readonly score: Score;
  /** "ready" waits for a serve. */
  readonly stage: "ready" | "play" | "over";
  readonly serveTo: Side;
  /** Seconds played, for the computer's sway. */
  readonly time: number;
}

/** What one player asks for. */
export interface PaddleMove {
  /** -1 is up and 1 is down. */
  readonly push: number;
  /** Where a finger holds the paddle, instead of pushing it. */
  readonly to?: number;
}

export interface PaddleInput {
  readonly left: PaddleMove;
  readonly right: PaddleMove;
  readonly serve: boolean;
}

export type PaddleEvent =
  | { readonly type: "served" }
  /** Off the top or bottom. */
  | { readonly type: "bounced" }
  | { readonly type: "hit"; readonly side: Side }
  | { readonly type: "point"; readonly side: Side }
  | { readonly type: "over"; readonly winner: Side };

const MIDDLE = { x: TABLE.width / 2, y: TABLE.height / 2, vx: 0, vy: 0 };

export function newPaddleGame({ players, level }: MatchOptions, rng: Rng): PaddleState {
  return {
    players,
    level,
    paddles: [MIDDLE.y, MIDDLE.y],
    ball: MIDDLE,
    score: [0, 0],
    stage: "ready",
    serveTo: rng() < 0.5 ? 0 : 1,
    time: 0,
  };
}

/** The game `seconds` later. */
export function stepPaddle(
  state: PaddleState,
  input: PaddleInput,
  seconds: number,
  rng: Rng,
): { state: PaddleState; events: PaddleEvent[] } {
  const events: PaddleEvent[] = [];
  const emit = (e: PaddleEvent) => void events.push(e);
  let now = state;
  if (input.serve && now.stage === "ready") {
    now = serve(now, rng);
    emit({ type: "served" });
  }
  const steps = Math.ceil(seconds / LONGEST_STEP);
  for (let i = 0; i < steps; i++) now = moveBall(movePaddles(now, input, seconds / steps), seconds / steps, emit);
  return { state: now, events };
}

function serve(state: PaddleState, rng: Rng): PaddleState {
  const angle = (rng() - 0.5) * 0.8;
  const way = state.serveTo === 0 ? -1 : 1;
  return {
    ...state,
    stage: "play",
    ball: { ...MIDDLE, vx: Math.cos(angle) * SERVE_SPEED * way, vy: Math.sin(angle) * SERVE_SPEED },
  };
}

const onTable = (y: number) => Math.max(PADDLE.height / 2, Math.min(TABLE.height - PADDLE.height / 2, y));

function movePaddles(state: PaddleState, input: PaddleInput, seconds: number): PaddleState {
  const time = state.time + seconds;
  const move = (y: number, { push, to }: PaddleMove) => onTable(to ?? y + push * PADDLE_SPEED * seconds);
  const [left, right] = state.paddles;
  return {
    ...state,
    time,
    paddles: [move(left, input.left), state.players === 2 ? move(right, input.right) : onTable(computer(state, time, seconds))],
  };
}

/** The computer follows the ball as it comes, and goes back to the middle
 *  as it leaves. */
function computer({ ball, level, paddles }: PaddleState, time: number, seconds: number): number {
  const aim = ball.vx > 0 ? ball.y + Math.sin(time / 0.3) * COMPUTER_SWAY[level] : MIDDLE.y;
  const away = aim - paddles[1];
  return paddles[1] + Math.sign(away) * Math.min(Math.abs(away), COMPUTER_SPEED[level] * seconds);
}

function moveBall(state: PaddleState, seconds: number, emit: (e: PaddleEvent) => void): PaddleState {
  if (state.stage !== "play") return state;
  let { x, y, vx, vy } = state.ball;
  x += vx * seconds;
  y += vy * seconds;
  if (y < BALL || y > TABLE.height - BALL) {
    vy = y < BALL ? Math.abs(vy) : -Math.abs(vy);
    y = y < BALL ? BALL : TABLE.height - BALL;
    emit({ type: "bounced" });
  }

  const side: Side = vx < 0 ? 0 : 1;
  const paddle = state.paddles[side];
  // How far the ball is from the edge of the table it is going towards.
  const left = side === 0 ? x : TABLE.width - x;
  const front = PADDLE.inset + PADDLE.width + 6;
  if (left < front && left > PADDLE.inset && Math.abs(y - paddle) < PADDLE.height / 2 + BALL) {
    const angle = (y - paddle) / (PADDLE.height / 2);
    const speed = Math.min(TOP_SPEED, Math.hypot(vx, vy) * FASTER);
    vx = Math.cos(angle) * speed * (side === 0 ? 1 : -1);
    vy = Math.sin(angle) * speed;
    x = side === 0 ? front : TABLE.width - front;
    emit({ type: "hit", side });
  }

  if (left > -10) return { ...state, ball: { x, y, vx, vy } };
  const scorer: Side = side === 0 ? 1 : 0;
  const score = addPoint(state.score, scorer);
  const winner = winnerOf(score);
  emit({ type: "point", side: scorer });
  if (winner !== null) emit({ type: "over", winner });
  // Whoever missed is served to.
  return { ...state, score, ball: MIDDLE, serveTo: side, stage: winner === null ? "ready" : "over" };
}
