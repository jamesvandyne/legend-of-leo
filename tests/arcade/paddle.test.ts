import { describe, expect, it } from "vitest";
import { newPaddleGame, PADDLE, stepPaddle, TABLE, type PaddleEvent, type PaddleInput, type PaddleState } from "../../src/arcade/paddle/rules";
import { playPaddle } from "./players";

const HALF = () => 0.5; // a straight serve, to the right
const STILL: PaddleInput = { left: { push: 0 }, right: { push: 0 }, serve: false };
const two = (more: Partial<PaddleState> = {}): PaddleState => ({ ...newPaddleGame({ players: 2, level: "normal" }, HALF), ...more });
const playing = (ball: Partial<PaddleState["ball"]>, more: Partial<PaddleState> = {}) =>
  two({ stage: "play", ball: { x: 320, y: 200, vx: 0, vy: 0, ...ball }, ...more });

function run(state: PaddleState, seconds: number, input = STILL) {
  const events: PaddleEvent[] = [];
  for (let t = 0; t < seconds; t += 1 / 60) {
    const next = stepPaddle(state, input, 1 / 60, HALF);
    state = next.state;
    events.push(...next.events);
  }
  return { state, events, types: events.map((e) => e.type) };
}
const speed = ({ ball }: PaddleState) => Math.hypot(ball.vx, ball.vy);

describe("Paddle Ball", () => {
  it("waits for a serve", () => {
    expect(run(two(), 1).state.ball.x).toBe(320);
    const { state, events } = stepPaddle(two(), { ...STILL, serve: true }, 1 / 60, HALF);
    expect(events).toEqual([{ type: "served" }]);
    expect(state.stage).toBe("play");
    expect(state.ball.vx).toBeGreaterThan(0);
  });

  it("bounces the ball off the top and bottom", () => {
    const up = run(playing({ y: 20, vx: 10, vy: -200 }), 0.3);
    expect(up.types).toEqual(["bounced"]);
    expect(up.state.ball.vy).toBe(200);
    expect(run(playing({ y: 380, vx: 10, vy: 200 }), 0.3).state.ball.vy).toBe(-200);
  });

  it("sends the ball back faster from either paddle, straight from the middle", () => {
    for (const [side, x, vx] of [
      [0, 60, -300],
      [1, TABLE.width - 60, 300],
    ] as const) {
      const { state, events } = run(playing({ x, vx }), 0.2);
      expect(events).toEqual([{ type: "hit", side }]);
      expect(Math.sign(state.ball.vx)).toBe(-Math.sign(vx));
      expect(speed(state)).toBeCloseTo(300 * 1.06);
      expect(state.ball.vy).toBeCloseTo(0);
    }
  });

  it("sends the ball off at an angle from the edge of a paddle", () => {
    const from = (y: number) => run(playing({ x: 60, y, vx: -300 }), 0.2).state.ball.vy;
    expect(from(230)).toBeGreaterThan(200);
    expect(from(170)).toBeLessThan(-200);
    expect(from(230)).toBeGreaterThan(from(215));
  });

  it("never lets the ball go too fast, or through a paddle in a slow frame", () => {
    const { state, events } = stepPaddle(playing({ x: 80, vx: -720 }), STILL, 0.1, HALF);
    expect(events).toEqual([{ type: "hit", side: 0 }]);
    expect(speed(state)).toBeCloseTo(720);
  });

  it("gives a point for a missed ball, and serves to whoever missed", () => {
    const missed = run(playing({ x: 60, vx: -300 }, { paddles: [350, 200] }), 0.5);
    expect(missed.events).toEqual([{ type: "point", side: 1 }]);
    expect(missed.state).toMatchObject({ score: [0, 1], stage: "ready", serveTo: 0 });
    expect(stepPaddle(missed.state, { ...STILL, serve: true }, 1 / 60, HALF).state.ball.vx).toBeLessThan(0);
  });

  it("ends at 7, and stays ended", () => {
    const end = run(playing({ x: 580, vx: 300 }, { paddles: [200, 350], score: [6, 6] }), 0.5);
    expect(end.events).toEqual([
      { type: "point", side: 0 },
      { type: "over", winner: 0 },
    ]);
    expect(end.state).toMatchObject({ score: [7, 6], stage: "over" });
    expect(run(end.state, 1, { ...STILL, serve: true }).events).toEqual([]);
  });

  it("moves each paddle by its own keys or finger, and keeps it on the table", () => {
    const moved = run(two(), 0.2, { left: { push: -1 }, right: { push: 1 }, serve: false }).state.paddles;
    expect(moved[0]).toBeLessThan(200);
    expect(moved[1]).toBeGreaterThan(200);
    expect(run(two(), 0.1, { left: { push: 0, to: 90 }, right: { push: 0, to: 310 }, serve: false }).state.paddles).toEqual([90, 310]);
    expect(run(two(), 2, { left: { push: -1 }, right: { push: 0, to: 999 }, serve: false }).state.paddles).toEqual([
      PADDLE.height / 2,
      TABLE.height - PADDLE.height / 2,
    ]);
  });

  it("doesn't let player 1 move the computer", () => {
    const alone = newPaddleGame({ players: 1, level: "hard" }, HALF);
    expect(run(alone, 0.5, { ...STILL, right: { push: 1, to: 60 } }).state.paddles[1]).toBe(200);
  });
});

describe("the computer at Paddle Ball", () => {
  const SEEDS = [1, 2, 3, 4, 5, 6];
  const wins = (level: Parameters<typeof playPaddle>[0], edge: Parameters<typeof playPaddle>[2]) =>
    SEEDS.filter((seed) => {
      const { events } = playPaddle(level, seed, edge);
      const end = events.find((e) => e.type === "over");
      return end?.type === "over" && end.winner === 0;
    }).length;

  it("is beaten on Easy by someone who only follows the ball a little off the middle", () => {
    expect(wins("easy", 10)).toBe(6);
  });

  it("can be beaten on Hard with the edges of the paddle", () => {
    expect(wins("hard", 28)).toBeGreaterThan(3);
  });

  it("beats someone who doesn't move, at every level", () => {
    for (const level of ["easy", "normal", "hard"] as const) expect(wins(level, "still")).toBe(0);
    expect(playPaddle("easy", 1, "still").state.stage).toBe("over");
  });

  it("scores more points the harder it is", () => {
    // One game says little, so it takes many to tell the levels apart.
    const games = Array.from({ length: 40 }, (_, i) => i + 1);
    const against = (level: Parameters<typeof playPaddle>[0]) =>
      games.reduce((sum, seed) => sum + playPaddle(level, seed, 15).state.score[1], 0);
    expect(against("easy")).toBeLessThan(against("normal"));
    expect(against("normal")).toBeLessThan(against("hard"));
  });
});
