// Tuning values for a room. Times are in milliseconds.

import type { Board } from "./board";

export interface GameConfig {
  /** The room's grid. Leo starts top-left and the monster bottom-right. */
  board: Board;
  /** How many squares hold a correct answer when a question goes up. */
  correctSquares: number;
  /** How many squares are deep water in a Sea room, and ice in an Ice
   *  Mountain room. Starting values, to tune with kids. */
  twistSquares: { deepWater: number; ice: number };
  hearts: number;
  /** False in the Dojo: no monster, no sword, and a wrong munch costs no
   *  heart. */
  monster: boolean;
  /** Correct munches in a row needed to fill the sword gauge. */
  swordStreak: number;
  /** How long a sword swing stuns the monster. */
  stunMs: number;
  /** How long the player cannot be hurt again after a hit. */
  invulnerableMs: number;
  /** Time between monster steps. Playtested as good at 1600. */
  monsterStepMs: number;
  /** Time between steps when walking to a tapped square. */
  walkStepMs: number;
  /** Chance that a monster step moves toward the player instead of randomly. */
  chaseChance: number;
  /** Sword hits that beat the monster, or null for an ordinary room that
   *  is won by munching every correct answer. */
  bossHp: number | null;
  /** The Volcano's burning answers, or null for rooms without them. */
  burn: BurnConfig | null;
  /** The Sea's deep water, or null for rooms without it. */
  water: WaterConfig | null;
  /** The Ice Mountain's ice squares, or null for rooms without them. A step
   *  off ice slides Leo one square further the same way. The monster does
   *  not slide. */
  ice: readonly number[] | null;
}

/** The parts of a room's config that make its twist. */
export type TwistRules = Pick<GameConfig, "burn" | "water" | "ice">;

/** Every so often one uneaten square glows, then swaps its answer with
 *  another uneaten square. */
export interface BurnConfig {
  /** Time from one glow starting to the next. */
  everyMs: number;
  /** How long a square glows before it swaps. */
  glowMs: number;
}

/** Deep water squares are slow to leave: a step out of one waits until
 *  `wadeMs` after Leo stepped in. The monster is not slowed. */
export interface WaterConfig {
  cells: readonly number[];
  wadeMs: number;
}

/** How long Leo wades in deep water (twice a tap-walk step). A starting
 *  value, to tune with kids. How many squares are deep water is up to the
 *  room (twistSquares). */
export const deepWaterTwist = { wadeMs: 360 };

/** The board of a regular room: every map room and free play. */
export const roomBoard: Board = { cols: 5, rows: 4 };

/** Boss rooms keep the bigger board. */
export const bossBoard: Board = { cols: 6, rows: 5 };

/** Starting values, to tune with kids. */
export const burningTwist: BurnConfig = { everyMs: 8000, glowMs: 4000 };

export const defaultConfig: GameConfig = {
  board: roomBoard,
  correctSquares: 6,
  twistSquares: { deepWater: 5, ice: 4 },
  hearts: 3,
  monster: true,
  swordStreak: 3,
  stunMs: 3000,
  invulnerableMs: 2000,
  monsterStepMs: 1600,
  walkStepMs: 180,
  chaseChance: 0.6,
  bossHp: null,
  burn: null,
  water: null,
  ice: null,
};

/** A boss room: won by sword hits, not by clearing the board. The world
 *  sets each boss's own number of hits (bossHpFor). */
export const bossConfig: GameConfig = {
  ...defaultConfig,
  board: bossBoard,
  correctSquares: 8,
  twistSquares: { deepWater: 8, ice: 6 },
  bossHp: 3,
};

/** A Dojo board: one kanji's readings, with nothing chasing Leo. */
export const dojoConfig: GameConfig = { ...defaultConfig, board: { cols: 3, rows: 4 }, monster: false };
