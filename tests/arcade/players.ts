// Pretend players for the arcade's games, for tests.

import type { Level } from "../../src/arcade/match";
import { newHockeyGame, stepHockey, type HockeyEvent, type HockeyState } from "../../src/arcade/hockey/rules";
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

/** Play a whole game of air hockey against the computer. "still" never
 *  moves. The others get behind the puck and send it at the corner of the
 *  goal the computer isn't in, with a hand that goes up to `speed`. `watch`
 *  sees every moment. */
export function playHockey(level: Level, seed: number, speed: number | "still", watch: (state: HockeyState) => void = () => {}, minutes = 15) {
  const rng = seededRng(seed);
  let state = newHockeyGame({ players: 1, level });
  const events: HockeyEvent[] = [];
  let shake = 0;
  for (let t = 0; t < minutes * 60 && !state.over; t += FRAME) {
    const { puck } = state;
    const [me, computer] = state.mallets;
    if (rng() < 0.02) shake = (rng() - 0.5) * 30;
    // Guard the goal, where the puck will come.
    let to = { x: 200 + (puck.x - 200) * 0.3 + shake, y: 530 };
    if (puck.vy > 100 && puck.y < 530) {
      const width = 358;
      const along = (((puck.x - 21 + (puck.vx * (530 - puck.y)) / puck.vy) % (2 * width)) + 2 * width) % (2 * width);
      const x = 21 + (along > width ? 2 * width - along : along);
      to = { x: Math.max(130, Math.min(270, x)) + shake * 0.5, y: 530 };
    }
    if (puck.y > 545) to = { x: 200, y: 430 };
    else if (puck.y > 290 && puck.vy < 150) {
      const goalX = computer.x < 200 ? 260 : 140;
      const far = Math.hypot(goalX - puck.x, puck.y);
      const line = { x: (goalX - puck.x) / far, y: -puck.y / far };
      const behind = { x: puck.x - line.x * 70 + shake * 0.3, y: puck.y - line.y * 70 };
      const ready = me.y > puck.y + 30 && Math.hypot(me.x - behind.x, me.y - Math.min(566, behind.y)) < 45;
      to = ready ? { x: puck.x + line.x * 20, y: puck.y + line.y * 20 } : behind;
    }
    const reach = speed === "still" ? 0 : Math.min(1, (speed * FRAME) / (Math.hypot(to.x - me.x, to.y - me.y) || 1));
    const hand = { x: me.x + (to.x - me.x) * reach, y: me.y + (to.y - me.y) * reach };
    const next = stepHockey(state, [{ x: 0, y: 0, to: hand }, { x: 0, y: 0 }], FRAME, rng);
    state = next.state;
    events.push(...next.events);
    watch(state);
  }
  return { state, events };
}
