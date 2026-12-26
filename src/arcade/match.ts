// What Paddle Ball and air hockey share: who plays, and who has won.

export type Level = "easy" | "normal" | "hard";
export const LEVELS: readonly Level[] = ["easy", "normal", "hard"];

export interface MatchOptions {
  readonly players: 1 | 2;
  /** How good the computer is, with one player. */
  readonly level: Level;
}

/** Points needed to win. */
export const WINNING_SCORE = 7;

/** The first side is Leo, or player 1. The second is the computer, or
 *  player 2. */
export type Side = 0 | 1;
export type Score = readonly [number, number];

export const addPoint = (score: Score, side: Side): Score => (side === 0 ? [score[0] + 1, score[1]] : [score[0], score[1] + 1]);

export const winnerOf = (score: Score): Side | null => (score[0] >= WINNING_SCORE ? 0 : score[1] >= WINNING_SCORE ? 1 : null);
