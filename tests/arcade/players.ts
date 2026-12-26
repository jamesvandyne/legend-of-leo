// Pretend players for the arcade's games, for tests.

import type { Level } from "../../src/arcade/match";
import { newPaddleGame, stepPaddle, TABLE, type PaddleEvent, type PaddleState } from "../../src/arcade/paddle/rules";
import { seededRng } from "../../src/world3d/rules/noise";

const FRAME = 1 / 60;

/** Play a whole game of Paddle Ball against the computer. The player moves
 *  as the arrow keys do, and hits with the part of the paddle `edge` from
 *  its middle. */
export function playPaddle(level: Level, seed: number, edge: number | "still", minutes = 20): { state: PaddleState; events: PaddleEvent[] } {
  const rng = seededRng(seed);
  let state = newPaddleGame({ players: 1, level }, rng);
  const events: PaddleEvent[] = [];
  for (let t = 0; t < minutes * 60 && state.stage !== "over"; t += FRAME) {
    const aim = state.ball.vx < 0 && edge !== "still" ? state.ball.y - edge * (state.paddles[1] < TABLE.height / 2 ? 1 : -1) : TABLE.height / 2;
    const away = aim - state.paddles[0];
    const push = edge === "still" || Math.abs(away) < 4 ? 0 : Math.sign(away);
    const next = stepPaddle(state, { left: { push }, right: { push: 0 }, serve: true }, FRAME, rng);
    state = next.state;
    events.push(...next.events);
  }
  return { state, events };
}
