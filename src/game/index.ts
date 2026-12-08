// The rules of a room, as a pure state machine.
//
// createRoom() builds the starting state. step() applies one action and
// returns the new state plus the events that happened, which the view
// turns into messages and animations. Nothing here touches the DOM, the
// real clock or Math.random: time and randomness are passed in.

import { pick, type Rng } from "../rng";
import {
  closest,
  dirBetween,
  farthestCorner,
  neighbor,
  neighbors,
  sizeOf,
  startSquares,
  stepAround,
  stepToward,
  type Board,
  type Dir,
} from "./board";
import { defaultConfig, type GameConfig, type TwistRules } from "./config";

export type { Board, Dir } from "./board";
export { sizeOf, startSquares } from "./board";
export type { BurnConfig, GameConfig, TwistRules, WaterConfig } from "./config";
export { bossBoard, bossConfig, burningTwist, deepWaterTwist, defaultConfig, dojoConfig, roomBoard } from "./config";

/** What the game needs to know about a room's question. */
export interface RoomRules {
  /** The answer on each square. An empty string is an empty square. */
  cells: readonly string[];
  isCorrect(cell: string): boolean;
}

export interface RoomState {
  readonly config: GameConfig;
  readonly isCorrect: (cell: string) => boolean;
  readonly cells: readonly string[];
  readonly player: number;
  readonly monster: number;
  readonly hearts: number;
  /** Correct munches in a row, up to config.swordStreak. */
  readonly streak: number;
  /** True once the room is cleared, the boss is beaten or every heart is lost. */
  readonly over: boolean;
  /** Sword hits the boss can still take, or null when the monster is not a boss. */
  readonly bossHp: number | null;
  readonly invulnerableUntil: number;
  readonly stunnedUntil: number;
  /** The square the player is walking to after a tap, if any. */
  readonly walkTarget: number | null;
  /** Game time of the next tap-walk step. */
  readonly nextWalkAt: number;
  /** Game time of the next monster step. */
  readonly nextMonsterAt: number;
  /** The square glowing before it swaps its answer, and the game time it
   *  swaps, if one is glowing. */
  readonly glow: Glow | null;
  /** Game time when the next square starts to glow. */
  readonly nextBurnAt: number;
  /** Game time until which Leo is wading in deep water and cannot step out. */
  readonly wadeUntil: number;
  /** Game time of Leo's first move or munch, when the room's clock starts,
   *  or null before it. */
  readonly startedAt: number | null;
  /** Game time the room ended (won or lost), when its clock stops, or null
   *  while it is still being played. */
  readonly endedAt: number | null;
  /** Wrong munches so far, across every wave. */
  readonly wrongMunches: number;
  /** Times the monster caught Leo so far. */
  readonly timesCaught: number;
}

export interface Glow {
  cell: number;
  endsAt: number;
}

export type Action =
  | { type: "move"; dir: Dir }
  | { type: "walkTo"; cell: number }
  | { type: "munch" }
  /** Time has passed: take any tap-walk or monster steps that are due. */
  | { type: "tick" };

export type GameEvent =
  | { type: "munchGood"; cell: string; streak: number }
  | { type: "munchBad"; cell: string }
  | { type: "roomClear" }
  | { type: "caught" }
  | { type: "swing" }
  /** A sword swing hit the boss. */
  | { type: "bossHit"; hpLeft: number }
  | { type: "bossDefeated" }
  /** A boss room ran out of correct answers: call refillBoard() with a new
   *  question (needsNewQuestion() says so). */
  | { type: "boardCleared" }
  | { type: "gameOver" }
  /** A square started to glow. */
  | { type: "burnStart"; cell: number }
  /** The glowing square swapped its answer with another square. */
  | { type: "burnSwap"; from: number; to: number };

export interface StepResult {
  state: RoomState;
  events: GameEvent[];
}

/** A new room starting at game time `now`. */
export function createRoom(
  rules: RoomRules,
  now = 0,
  config: GameConfig = defaultConfig,
): RoomState {
  const start = startSquares(config.board);
  return {
    config,
    isCorrect: rules.isCorrect,
    cells: [...rules.cells],
    player: start.player,
    monster: config.monster ? start.monster : -1,
    hearts: config.hearts,
    streak: 0,
    over: false,
    bossHp: config.bossHp,
    invulnerableUntil: 0,
    stunnedUntil: 0,
    walkTarget: null,
    nextWalkAt: now,
    nextMonsterAt: config.monster ? now + config.monsterStepMs : Infinity,
    glow: null,
    nextBurnAt: config.burn ? now + config.burn.everyMs : Infinity,
    wadeUntil: 0,
    startedAt: null,
    endedAt: null,
    wrongMunches: 0,
    timesCaught: 0,
  };
}

/** Stars for how a room was played: 1 for clearing it, 2 with no wrong
 *  munch, 3 with no wrong munch and never caught by the monster. */
export function stars(state: RoomState): 1 | 2 | 3 {
  if (state.wrongMunches > 0) return 1;
  return state.timesCaught > 0 ? 2 : 3;
}

/** How long the room has been played at game time `now`, in ms: from Leo's
 *  first move or munch until the room ended, or until `now`. */
export function roomTime(state: RoomState, now: number): number {
  if (state.startedAt === null) return 0;
  return (state.endedAt ?? now) - state.startedAt;
}

/** A time in whole seconds, rounded down: what the player sees, and what a
 *  best time is compared by. */
export function wholeSeconds(ms: number): number {
  return Math.floor(ms / 1000);
}

/** `count` different random squares, never one in `avoid`: where a room's
 *  special squares (such as deep water) go. */
export function scatter(rng: Rng, board: Board, count: number, avoid: readonly number[]): number[] {
  const free = [...Array(sizeOf(board)).keys()].filter((i) => !avoid.includes(i));
  const chosen: number[] = [];
  while (chosen.length < count && free.length) chosen.push(free.splice(Math.floor(rng() * free.length), 1)[0]);
  return chosen.sort((a, b) => a - b);
}

/** Where a step from `cell` lands: the next square, or one further when
 *  stepping off ice (stopping at the edge). Null at the edge. */
export function landing(board: Board, cell: number, dir: Dir, ice: readonly number[]): number | null {
  const next = neighbor(board, cell, dir);
  if (next === null || !ice.includes(cell)) return next;
  return neighbor(board, next, dir) ?? next;
}

/** Whether Leo can get to every square from `start` with these ice squares.
 *  Ice around a square can make it one he always slides past. */
export function allReachable(board: Board, ice: readonly number[], start: number): boolean {
  const seen = new Set([start]);
  const todo = [start];
  const dirs: Dir[] = ["up", "down", "left", "right"];
  while (todo.length) {
    const cell = todo.pop()!;
    for (const dir of dirs) {
      const to = landing(board, cell, dir, ice);
      if (to !== null && !seen.has(to)) {
        seen.add(to);
        todo.push(to);
      }
    }
  }
  return seen.size === sizeOf(board);
}

/** `count` random ice squares, never one in `avoid`, placed so every square
 *  can still be reached from `start`. */
export function scatterIce(
  rng: Rng,
  board: Board,
  count: number,
  avoid: readonly number[],
  start: number,
): number[] {
  for (let tries = 0; tries < 100; tries++) {
    const ice = scatter(rng, board, count, avoid);
    if (allReachable(board, ice, start)) return ice;
  }
  return [];
}

/** Whether a square is ice in this room. */
export function isIce(state: RoomState, cell: number): boolean {
  return state.config.ice?.includes(cell) ?? false;
}

/** Whether a square is deep water in this room. */
export function isDeep(state: RoomState, cell: number): boolean {
  return state.config.water?.cells.includes(cell) ?? false;
}

/** Correct answers still on the board. */
export function goodLeft(state: RoomState): number {
  return state.cells.filter((c) => c && state.isCorrect(c)).length;
}

export function swordReady(state: RoomState): boolean {
  return state.streak >= state.config.swordStreak;
}

/** Whether a step calls for a new question on the board: the boss room ran
 *  out of correct answers, or the boss took a hit and is still standing. */
export function needsNewQuestion(events: readonly GameEvent[]): boolean {
  return events.some((e) => e.type === "boardCleared" || (e.type === "bossHit" && e.hpLeft > 0));
}

/** Put a new question on the board, keeping everything else (hearts, sword,
 *  positions, boss HP). Used when a boss room runs out of correct answers. */
export function refillBoard(state: RoomState, rules: RoomRules): RoomState {
  if (state.over) return state;
  return { ...state, cells: [...rules.cells], isCorrect: rules.isCorrect, glow: null };
}

/** Swap the room's twist for another at game time `now`, keeping the board,
 *  positions, hearts, sword and boss HP. The old twist ends completely: no
 *  glow, wading or tap-walk is left over. A new burn waits its usual
 *  interval before the first glow. */
export function changeTwist(state: RoomState, twist: TwistRules, now: number): RoomState {
  if (state.over) return state;
  return {
    ...state,
    config: { ...state.config, ...twist },
    glow: null,
    nextBurnAt: twist.burn ? now + twist.burn.everyMs : Infinity,
    wadeUntil: 0,
    walkTarget: null,
  };
}

/** Apply one action. `now` is the current game time in ms. When nothing
 *  happens the same state object is returned, so callers can skip work. */
export function step(state: RoomState, action: Action, now: number, rng: Rng): StepResult {
  if (state.over) return { state, events: [] };
  if (action.type === "tick" && !walkDue(state, now) && now < state.nextMonsterAt && !burnDue(state, now)) {
    return { state, events: [] };
  }
  const s: Draft = { ...state, cells: [...state.cells] };
  const events: GameEvent[] = [];
  if (action.type !== "tick") s.startedAt ??= now;
  switch (action.type) {
    case "move": {
      const n = neighbor(s.config.board, s.player, action.dir);
      if (n === null) break;
      if (now < s.wadeUntil) {
        // Still wading: take the step once Leo is out, so the key is not lost.
        s.walkTarget = n;
        s.nextWalkAt = s.wadeUntil;
      } else {
        moveTo(s, n, now, events);
      }
      break;
    }
    case "walkTo":
      s.walkTarget = action.cell === s.player ? null : action.cell;
      walkStep(s, now, events);
      break;
    case "munch":
      munch(s, events);
      break;
    case "tick":
      if (walkDue(s, now)) walkStep(s, now, events);
      if (now >= s.nextMonsterAt && !s.over) {
        // Keep the monster on a steady beat, skipping any missed beats.
        while (s.nextMonsterAt <= now) s.nextMonsterAt += s.config.monsterStepMs;
        monsterStep(s, now, rng, events);
      }
      if (burnDue(s, now) && !s.over) burnStep(s, now, rng, events);
      break;
  }
  if (s.over) {
    s.glow = null;
    s.endedAt = now;
  }
  return { state: s, events };
}

type Draft = { -readonly [K in keyof RoomState]: RoomState[K] } & { cells: string[] };

/** Move Leo one step to a neighboring square. Stepping off ice slides him
 *  one square further, unless he met the monster first or hit the edge;
 *  a slide ends a tap-walk. */
function moveTo(s: Draft, cell: number, now: number, events: GameEvent[]) {
  const from = s.player;
  const before = events.length;
  enter(s, cell, now, events);
  if (s.over || !s.config.ice?.includes(from)) return;
  const met = events.slice(before).some((e) => e.type === "caught" || e.type === "swing");
  const further = neighbor(s.config.board, cell, dirBetween(s.config.board, from, cell));
  if (met || further === null) return;
  s.walkTarget = null;
  enter(s, further, now, events);
}

function enter(s: Draft, cell: number, now: number, events: GameEvent[]) {
  s.player = cell;
  s.wadeUntil = s.config.water?.cells.includes(cell) ? now + s.config.water.wadeMs : 0;
  // Leo's square never swaps: stepping on the glow puts it out.
  if (s.glow?.cell === cell) s.glow = null;
  checkContact(s, now, events);
}

const walkDue = (s: RoomState, now: number) => s.walkTarget !== null && now >= s.nextWalkAt;

function walkStep(s: Draft, now: number, events: GameEvent[]) {
  if (s.walkTarget === null) return;
  if (now < s.wadeUntil) {
    s.nextWalkAt = s.wadeUntil;
    return;
  }
  const target = s.walkTarget;
  s.nextWalkAt = now + s.config.walkStepMs;
  const next = walkNext(s, target, now);
  // The monster is in the way: wait for it to move.
  if (next === null) return;
  moveTo(s, next, now, events);
  if (s.player === target || s.over) s.walkTarget = null;
}

/** The square a tap-walk steps to next. It goes around the monster, unless
 *  meeting it can't hurt: it is stunned, or the sword is ready to swing. */
function walkNext(s: RoomState, target: number, now: number): number | null {
  const { board } = s.config;
  if (!s.config.monster || swordReady(s) || now < s.stunnedUntil) return stepToward(board, s.player, target);
  return stepAround(board, s.player, target, s.monster, isIce(s, s.player));
}

function munch(s: Draft, events: GameEvent[]) {
  const cell = s.cells[s.player];
  if (!cell) return;
  s.cells[s.player] = "";
  if (s.isCorrect(cell)) {
    s.streak = Math.min(s.config.swordStreak, s.streak + 1);
    events.push({ type: "munchGood", cell, streak: s.streak });
    if (goodLeft(s) === 0) {
      if (s.bossHp === null) {
        s.over = true;
        events.push({ type: "roomClear" });
      } else {
        events.push({ type: "boardCleared" });
      }
    }
  } else {
    s.streak = 0;
    s.wrongMunches++;
    events.push({ type: "munchBad", cell });
    if (s.config.monster) loseHeart(s, events);
  }
}

function monsterStep(s: Draft, now: number, rng: Rng, events: GameEvent[]) {
  if (now < s.stunnedUntil) return;
  const { board } = s.config;
  const options = neighbors(board, s.monster);
  s.monster = rng() < s.config.chaseChance ? closest(board, options, s.player) : pick(rng, options);
  checkContact(s, now, events);
}

/** The player and monster share a square: swing if the sword is ready,
 *  otherwise get hurt unless still invulnerable from the last hit. */
function checkContact(s: Draft, now: number, events: GameEvent[]) {
  if (s.player !== s.monster || now < s.stunnedUntil) return;
  if (swordReady(s)) {
    s.streak = 0;
    s.stunnedUntil = now + s.config.stunMs;
    s.monster = farthestCorner(s.config.board, s.player);
    s.walkTarget = null;
    events.push({ type: "swing" });
    if (s.bossHp !== null) hitBoss(s, events);
    return;
  }
  if (now > s.invulnerableUntil) {
    s.walkTarget = null;
    s.invulnerableUntil = now + s.config.invulnerableMs;
    s.monster = farthestCorner(s.config.board, s.player);
    s.timesCaught++;
    events.push({ type: "caught" });
    loseHeart(s, events);
  }
}

const burnDue = (s: RoomState, now: number) => now >= (s.glow ? s.glow.endsAt : s.nextBurnAt);

/** Uneaten squares other than Leo's and any given ones. */
const uneaten = (s: Draft, ...not: number[]) =>
  s.cells.flatMap((c, i) => (c && i !== s.player && !not.includes(i) ? [i] : []));

/** Start a glow, or end one by swapping the glowing answer with another
 *  uneaten square. A glow starts only when it has a square to swap with. */
function burnStep(s: Draft, now: number, rng: Rng, events: GameEvent[]) {
  const { everyMs, glowMs } = s.config.burn!;
  if (!s.glow) {
    s.nextBurnAt = now + everyMs;
    const options = uneaten(s);
    if (options.length < 2) return;
    const cell = pick(rng, options);
    s.glow = { cell, endsAt: now + glowMs };
    events.push({ type: "burnStart", cell });
    return;
  }
  const from = s.glow.cell;
  s.glow = null;
  const options = uneaten(s, from);
  if (options.length === 0) return;
  const to = pick(rng, options);
  [s.cells[from], s.cells[to]] = [s.cells[to], s.cells[from]];
  events.push({ type: "burnSwap", from, to });
}

function hitBoss(s: Draft, events: GameEvent[]) {
  s.bossHp = Math.max(0, s.bossHp! - 1);
  events.push({ type: "bossHit", hpLeft: s.bossHp });
  if (s.bossHp === 0) {
    s.over = true;
    events.push({ type: "bossDefeated" });
  }
}

function loseHeart(s: Draft, events: GameEvent[]) {
  s.hearts--;
  if (s.hearts === 0) {
    s.over = true;
    events.push({ type: "gameOver" });
  }
}
