// The rules of a room, as a pure state machine.
//
// createRoom() builds the starting state. step() applies one action and
// returns the new state plus the events that happened, which the view
// turns into messages and animations. Nothing here touches the DOM, the
// real clock or Math.random: time and randomness are passed in.

import { pick, type Rng } from "../rng";
import { closest, farthestCorner, neighbor, neighbors, stepToward, type Dir } from "./board";
import { defaultConfig, type GameConfig } from "./config";

export type { Dir } from "./board";
export type { GameConfig } from "./config";
export { defaultConfig } from "./config";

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
  /** True once the room is cleared or every heart is lost. */
  readonly over: boolean;
  readonly invulnerableUntil: number;
  readonly stunnedUntil: number;
  /** The square the player is walking to after a tap, if any. */
  readonly walkTarget: number | null;
}

export type Action =
  | { type: "move"; dir: Dir }
  | { type: "walkTo"; cell: number }
  | { type: "walkStep" }
  | { type: "munch" }
  | { type: "monsterStep" };

export type GameEvent =
  | { type: "munchGood"; cell: string; streak: number }
  | { type: "munchBad"; cell: string }
  | { type: "roomClear" }
  | { type: "caught" }
  | { type: "swing" }
  | { type: "gameOver" };

export interface StepResult {
  state: RoomState;
  events: GameEvent[];
}

export function createRoom(rules: RoomRules, config: GameConfig = defaultConfig): RoomState {
  return {
    config,
    isCorrect: rules.isCorrect,
    cells: [...rules.cells],
    player: config.playerStart,
    monster: config.monsterStart,
    hearts: config.hearts,
    streak: 0,
    over: false,
    invulnerableUntil: 0,
    stunnedUntil: 0,
    walkTarget: null,
  };
}

/** Correct answers still on the board. */
export function goodLeft(state: RoomState): number {
  return state.cells.filter((c) => c && state.isCorrect(c)).length;
}

export function swordReady(state: RoomState): boolean {
  return state.streak >= state.config.swordStreak;
}

/** Apply one action. `now` is the current time in ms. */
export function step(state: RoomState, action: Action, now: number, rng: Rng): StepResult {
  if (state.over) return { state, events: [] };
  const s: Draft = { ...state, cells: [...state.cells] };
  const events: GameEvent[] = [];
  switch (action.type) {
    case "move": {
      const n = neighbor(s.player, action.dir);
      if (n !== null) moveTo(s, n, now, events);
      break;
    }
    case "walkTo":
      s.walkTarget = action.cell === s.player ? null : action.cell;
      walkStep(s, now, events);
      break;
    case "walkStep":
      walkStep(s, now, events);
      break;
    case "munch":
      munch(s, events);
      break;
    case "monsterStep":
      monsterStep(s, now, rng, events);
      break;
  }
  return { state: s, events };
}

type Draft = { -readonly [K in keyof RoomState]: RoomState[K] } & { cells: string[] };

function moveTo(s: Draft, cell: number, now: number, events: GameEvent[]) {
  s.player = cell;
  checkContact(s, now, events);
}

function walkStep(s: Draft, now: number, events: GameEvent[]) {
  if (s.walkTarget === null) return;
  const target = s.walkTarget;
  moveTo(s, stepToward(s.player, target), now, events);
  if (s.player === target || s.over) s.walkTarget = null;
}

function munch(s: Draft, events: GameEvent[]) {
  const cell = s.cells[s.player];
  if (!cell) return;
  s.cells[s.player] = "";
  if (s.isCorrect(cell)) {
    s.streak = Math.min(s.config.swordStreak, s.streak + 1);
    events.push({ type: "munchGood", cell, streak: s.streak });
    if (goodLeft(s) === 0) {
      s.over = true;
      events.push({ type: "roomClear" });
    }
  } else {
    s.streak = 0;
    events.push({ type: "munchBad", cell });
    loseHeart(s, events);
  }
}

function monsterStep(s: Draft, now: number, rng: Rng, events: GameEvent[]) {
  if (now < s.stunnedUntil) return;
  const options = neighbors(s.monster);
  s.monster = rng() < s.config.chaseChance ? closest(options, s.player) : pick(rng, options);
  checkContact(s, now, events);
}

/** The player and monster share a square: swing if the sword is ready,
 *  otherwise get hurt unless still invulnerable from the last hit. */
function checkContact(s: Draft, now: number, events: GameEvent[]) {
  if (s.player !== s.monster || now < s.stunnedUntil) return;
  if (swordReady(s)) {
    s.streak = 0;
    s.stunnedUntil = now + s.config.stunMs;
    s.monster = farthestCorner(s.player);
    s.walkTarget = null;
    events.push({ type: "swing" });
    return;
  }
  if (now > s.invulnerableUntil) {
    s.walkTarget = null;
    s.invulnerableUntil = now + s.config.invulnerableMs;
    s.monster = farthestCorner(s.player);
    events.push({ type: "caught" });
    loseHeart(s, events);
  }
}

function loseHeart(s: Draft, events: GameEvent[]) {
  s.hearts--;
  if (s.hearts === 0) {
    s.over = true;
    events.push({ type: "gameOver" });
  }
}
