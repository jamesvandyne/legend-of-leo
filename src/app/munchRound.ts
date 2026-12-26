// A round of Number Munch, in the desert's tent: five boards from the math
// rooms, one after another, with nothing chasing Leo. Nothing is saved.

import { generateRoom, math, remember, type RoomContent } from "../content";
import { dojoConfig, roomBoard, sizeOf, type GameConfig, type GameEvent } from "../game";
import type { Rng } from "../rng";
import { askQuestion, recordMunches, type AnswerGroup } from "./answers";

export const MUNCH_BOARDS = 5;

/** The school practice's calm rules, on a board as big as a math room's. */
export const munchConfig: GameConfig = { ...dojoConfig, board: roomBoard };

export interface MunchRound {
  readonly boards: readonly RoomContent[];
  /** The board being played, from 0. */
  readonly at: number;
  /** For each board so far, whether it had a wrong munch. */
  readonly missed: readonly boolean[];
  /** What was munched on each, for the end panel. */
  readonly answers: readonly AnswerGroup[];
}

/** Five boards taught up to the highest of the grades, no two the same. */
export function newMunchRound(grades: readonly number[], rng: Rng): MunchRound {
  const boards: RoomContent[] = [];
  let asked: string[] = [];
  while (boards.length < MUNCH_BOARDS) {
    const board = generateRoom(math, { grades }, rng, sizeOf(munchConfig.board), munchConfig.correctSquares, asked);
    asked = remember(asked, board.key);
    boards.push(board);
  }
  return { boards, at: 0, missed: [false], answers: askQuestion([], boards[0]) };
}

export const currentBoard = (round: MunchRound): RoomContent => round.boards[round.at];
export const isLastBoard = (round: MunchRound): boolean => round.at === round.boards.length - 1;

/** The round after a step's munches. */
export function munched(round: MunchRound, events: readonly GameEvent[]): MunchRound {
  const wrong = events.some((e) => e.type === "munchBad");
  return {
    ...round,
    missed: round.missed.map((m, i) => m || (i === round.at && wrong)),
    answers: recordMunches(round.answers, events, currentBoard(round)),
  };
}

export function nextBoard(round: MunchRound): MunchRound {
  const at = round.at + 1;
  return { ...round, at, missed: [...round.missed, false], answers: askQuestion(round.answers, round.boards[at]) };
}

/** How many boards had no wrong munch. */
export const cleanBoards = (round: MunchRound): number => round.missed.filter((m) => !m).length;
