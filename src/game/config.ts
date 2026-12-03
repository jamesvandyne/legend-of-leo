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
};
