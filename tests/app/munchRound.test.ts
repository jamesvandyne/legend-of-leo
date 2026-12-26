import { describe, expect, it } from "vitest";
import { cleanBoards, currentBoard, isLastBoard, MUNCH_BOARDS, munchConfig, munched, newMunchRound, nextBoard, type MunchRound } from "../../src/app/munchRound";
import { createRoom, step, type RoomState } from "../../src/game";
import { seededRng } from "../../src/world3d/rules/noise";

/** Munch every right square of the board up now, after a wrong one if asked. */
function clear(round: MunchRound, wrongFirst: boolean): { round: MunchRound; state: RoomState } {
  const board = currentBoard(round);
  let state = createRoom(board, 0, munchConfig);
  const squares = board.cells.map((_, i) => i);
  const wrong = squares.find((i) => !board.isCorrect(board.cells[i]))!;
  for (const cell of [...(wrongFirst ? [wrong] : []), ...squares.filter((i) => board.isCorrect(board.cells[i]))]) {
    const result = step({ ...state, player: cell }, { type: "munch" }, 0, Math.random);
    state = result.state;
    round = munched(round, result.events);
  }
  return { round, state };
}

describe("a round of Number Munch", () => {
  it("is five different boards, each 5 by 4 with 6 right answers", () => {
    for (let seed = 0; seed < 20; seed++) {
      const { boards } = newMunchRound([3], seededRng(seed));
      expect(boards).toHaveLength(MUNCH_BOARDS);
      expect(new Set(boards.map((b) => b.key)).size).toBe(MUNCH_BOARDS);
      for (const b of boards) {
        expect(b.cells).toHaveLength(20);
        expect(b.cells.filter(b.isCorrect)).toHaveLength(6);
      }
    }
  });

  it("follows the highest of the grades", () => {
    const signs = (grades: number[]) => {
      const cells = Array.from({ length: 40 }, (_, seed) => newMunchRound(grades, seededRng(seed)).boards.flatMap((b) => b.cells)).flat().join(" ");
      return ["×", "÷"].filter((s) => cells.includes(s));
    };
    expect(signs([1])).toEqual([]);
    expect(signs([2, 1])).toEqual([]);
    expect(signs([1, 3])).toEqual(["×"]);
    expect(signs([4, 2])).toEqual(["×", "÷"]);
  });

  it("goes through them all, and counts those with no wrong munch", () => {
    let round = newMunchRound([2], seededRng(4));
    for (let i = 0; i < MUNCH_BOARDS; i++) {
      expect(isLastBoard(round)).toBe(i === MUNCH_BOARDS - 1);
      const played = clear(round, i === 1 || i === 3);
      // Cleared, and no hearts lost for the wrong ones.
      expect(played.state).toMatchObject({ over: true, hearts: munchConfig.hearts });
      round = isLastBoard(round) ? played.round : nextBoard(played.round);
    }
    expect(cleanBoards(round)).toBe(3);
    expect(round.answers).toHaveLength(MUNCH_BOARDS);
    expect(round.answers.map((a) => a.munched.some((m) => !m.right))).toEqual([false, true, false, true, false]);
  });
});
