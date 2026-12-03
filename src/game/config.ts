// Tuning values for a room. Times are in milliseconds.

import { SIZE } from "./board";

export interface GameConfig {
  hearts: number;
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
  playerStart: number;
  monsterStart: number;
  /** Sword hits that beat the monster, or null for an ordinary room that
   *  is won by munching every correct answer. */
  bossHp: number | null;
}

export const defaultConfig: GameConfig = {
  hearts: 3,
  swordStreak: 3,
  stunMs: 3000,
  invulnerableMs: 2000,
  monsterStepMs: 1600,
  walkStepMs: 180,
  chaseChance: 0.6,
  playerStart: 0,
  monsterStart: SIZE - 1,
  bossHp: null,
};

/** A boss room: won by sword hits, not by clearing the board. */
export const bossConfig: GameConfig = { ...defaultConfig, bossHp: 3 };
