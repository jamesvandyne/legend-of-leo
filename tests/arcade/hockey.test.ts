import { describe, expect, it } from "vitest";
import { MALLET, newHockeyGame, PUCK, stepHockey, TABLE, type HockeyEvent, type HockeyInput, type HockeyState } from "../../src/arcade/hockey/rules";
import type { Level } from "../../src/arcade/match";
import { seededRng } from "../../src/world3d/rules/noise";
import { playHockey } from "./players";

const FRAME = 1 / 60;
const HALF = () => 0.5;
const STILL: HockeyInput = [
  { x: 0, y: 0 },
  { x: 0, y: 0 },
];
const two = (puck: Partial<HockeyState["puck"]> = {}, more: Partial<HockeyState> = {}): HockeyState => {
  const game = newHockeyGame({ players: 2, level: "normal" });
  return { ...game, pause: 0, puck: { x: 200, y: 300, vx: 0, vy: 0, ...puck }, ...more };
};
const mallet = (x: number, y: number) => ({ x, y, toX: x, toY: y });

function run(state: HockeyState, seconds: number, input = STILL, frame = FRAME) {
  const events: HockeyEvent[] = [];
  for (let t = 0; t < seconds; t += frame) {
    const next = stepHockey(state, input, frame, HALF);
    state = next.state;
    events.push(...next.events);
  }
  return { state, events, types: events.map((e) => e.type) };
}
const speed = ({ puck }: HockeyState) => Math.hypot(puck.vx, puck.vy);
const IN = TABLE.edge + PUCK;
/** On the table, or in one of the goals. */
const isOnTable = ({ puck: { x, y } }: HockeyState) =>
  x >= IN - 0.01 && x <= TABLE.width - IN + 0.01 && ((y >= IN - 0.01 && y <= TABLE.height - IN + 0.01) || (Math.abs(x - 200) <= TABLE.goal / 2 && y > -PUCK - 5 && y < TABLE.height + PUCK + 5));

describe("air hockey", () => {
  it("waits a moment before the puck moves", () => {
    const start = { ...newHockeyGame({ players: 2, level: "easy" }), puck: { x: 200, y: 300, vx: 100, vy: 0 } };
    expect(run(start, 0.5).state.puck.x).toBe(200);
    expect(run(start, 1).state.puck.x).toBeGreaterThan(200);
  });

  it("bounces the puck off all four walls, a little slower", () => {
    for (const [from, axis, way] of [
      [{ x: 40, y: 250, vx: -300 }, "vx", 1],
      [{ x: 360, y: 250, vx: 300 }, "vx", -1],
      [{ x: 60, y: 40, vy: -300 }, "vy", 1],
      [{ x: 60, y: 560, vy: 300 }, "vy", -1],
    ] as const) {
      const { state, types } = run(two(from), 0.15);
      expect(types).toEqual(["wall"]);
      expect(Math.sign(state.puck[axis])).toBe(way);
      expect(speed(state)).toBeLessThan(300 * 0.91);
      expect(speed(state)).toBeGreaterThan(200);
    }
  });

  it("sends the puck harder the harder the mallet moves", () => {
    const hit = (hand: number) => {
      let state = two({ y: 420 }, { mallets: [mallet(200, 500), mallet(200, 70)] });
      for (let i = 1; i <= 40; i++) {
        const next = stepHockey(state, [{ x: 0, y: 0, to: { x: 200, y: 500 - hand * i * FRAME } }, STILL[1]], FRAME, HALF);
        const struck = next.events.find((e) => e.type === "hit");
        if (struck?.type === "hit") return struck.speed;
        state = next.state;
      }
      throw new Error("never hit");
    };
    expect(hit(200)).toBeGreaterThan(300);
    expect(hit(400)).toBeGreaterThan(hit(200) * 1.5);
    expect(hit(900)).toBeLessThanOrEqual(950);
  });

  it("hits as hard on a slow screen as on a quick one", () => {
    const hit = (frame: number) => {
      const { events } = run(two({ y: 420 }, { mallets: [mallet(200, 500), mallet(200, 70)] }), 0.3, [{ x: 0, y: -1 }, STILL[1]], frame);
      const struck = events.find((e) => e.type === "hit");
      return struck?.type === "hit" ? struck.speed : 0;
    };
    expect(hit(1 / 60)).toBeGreaterThan(900);
    expect(Math.abs(hit(1 / 20) - hit(1 / 60))).toBeLessThan(20);
  });

  it("counts a goal at either end, and puts the puck by whoever let it in", () => {
    const up = run(two({ y: 60, vy: -400 }, { mallets: [mallet(200, 530), mallet(60, 70)] }), 0.4);
    expect(up.events).toEqual([{ type: "goal", side: 0 }]);
    expect(up.state).toMatchObject({ score: [1, 0], over: false, puck: { x: 200, vx: 0, vy: 0 } });
    expect(up.state.puck.y).toBeLessThan(300);
    expect(up.state.pause).toBeGreaterThan(0);
    const down = run(two({ y: 540, vy: 400 }, { mallets: [mallet(60, 530), mallet(200, 70)] }), 0.4);
    expect(down.events).toEqual([{ type: "goal", side: 1 }]);
    expect(down.state.puck.y).toBeGreaterThan(300);
  });

  it("only lets the puck out through the goals", () => {
    expect(run(two({ x: 90, y: 60, vy: -400 }, { mallets: [mallet(200, 530), mallet(330, 70)] }), 0.3).types).toEqual(["wall"]);
    // Into the mouth at a slant, it bounces off the post.
    const { state, events } = run(two({ x: 240, y: 30, vx: 300, vy: -200 }, { mallets: [mallet(200, 530), mallet(60, 70)] }), 0.4);
    expect(events[0].type).toBe("wall");
    expect(events).toContainEqual({ type: "goal", side: 0 });
    expect(state.score).toEqual([1, 0]);
  });

  it("ends at 7, and stays ended", () => {
    const end = run(two({ y: 60, vy: -400 }, { score: [6, 6], mallets: [mallet(200, 530), mallet(60, 70)] }), 0.4);
    expect(end.events).toEqual([
      { type: "goal", side: 0 },
      { type: "over", winner: 0 },
    ]);
    expect(end.state).toMatchObject({ score: [7, 6], over: true });
    expect(run(end.state, 3).events).toEqual([]);
  });

  it("keeps each mallet in its own half", () => {
    const far: HockeyInput = [
      { x: 0, y: 0, to: { x: -500, y: -500 } },
      { x: 1, y: 1 },
    ];
    const { mallets } = run(two({ x: 60, y: 300 }), 2, far).state;
    expect(mallets[0].x).toBe(TABLE.edge + MALLET);
    expect(mallets[0].y).toBe(300 + MALLET);
    expect(mallets[1].x).toBe(400 - TABLE.edge - MALLET);
    expect(mallets[1].y).toBe(300 - MALLET);
  });

  it("doesn't let player 1 move the computer", () => {
    const alone = newHockeyGame({ players: 1, level: "hard" });
    const push: HockeyInput = [STILL[0], { x: 1, y: 1 }];
    expect(run(alone, 1, push).state.mallets[1]).toEqual(run(alone, 1).state.mallets[1]);
  });
});

describe("the puck", () => {
  it("never leaves the table, however hard and wherever it is hit", () => {
    const rng = seededRng(5);
    for (let shot = 0; shot < 400; shot++) {
      const corner = { x: rng() < 0.5 ? 21 : 379, y: rng() < 0.5 ? 21 : 579 };
      const from = { x: 33 + rng() * 334, y: 327 + rng() * 240 };
      let state = two({ ...corner, vx: (rng() - 0.5) * 1900, vy: (rng() - 0.5) * 1900 }, { mallets: [mallet(from.x, from.y), mallet(400 - from.x, 600 - from.y)] });
      for (let i = 0; i < 30; i++) {
        const { puck } = state;
        const to = { x: puck.x, y: puck.y };
        state = stepHockey(state, [{ x: 0, y: 0, to }, { x: 0, y: 0, to }], i % 5 === 0 ? 0.1 : FRAME, rng).state;
        expect(isOnTable(state), JSON.stringify(state.puck)).toBe(true);
      }
    }
  });

  it("comes out of a corner by itself, also after being squeezed into it", () => {
    for (const [x, y] of [
      [21, 21],
      [379, 21],
      [21, 579],
      [379, 579],
    ]) {
      const squeeze = { x: 0, y: 0, to: { x, y } };
      const squeezed = run(two({ x, y }), 1, y > 300 ? [squeeze, STILL[1]] : [STILL[0], squeeze]).state;
      expect(isOnTable(squeezed)).toBe(true);
      const away: HockeyInput = [
        { x: 0, y: 0, to: { x: 200, y: 450 } },
        { x: 0, y: 0, to: { x: 200, y: 150 } },
      ];
      const { puck } = run(squeezed, 4, away).state;
      expect(Math.abs(puck.x - x)).toBeGreaterThan(30);
      expect(Math.abs(puck.y - y)).toBeGreaterThan(30);
    }
  });

  it("falls into the goal if it stops on the line", () => {
    expect(run(two({ x: 200, y: 5 }, { mallets: [mallet(200, 530), mallet(60, 70)] }), 2).types).toContain("goal");
  });

  it("never rests for long in the computer's half", () => {
    for (const level of ["easy", "normal", "hard"] as const) {
      let since = 0;
      let longest = 0;
      let spot = { x: 0, y: 0 };
      const watch = ({ puck }: HockeyState) => {
        const moved = Math.hypot(puck.x - spot.x, puck.y - spot.y) > 25;
        if (moved || puck.y > 300) {
          spot = puck;
          since = 0;
        }
        longest = Math.max(longest, (since += FRAME));
      };
      for (const seed of [1, 2, 3]) playHockey(level, seed, 350, watch);
      expect(longest, level).toBeLessThan(5);
    }
  });
});

describe("the computer at air hockey", () => {
  const SEEDS = [1, 2, 3, 4, 5, 6];
  const games = (level: Level, hand: number) => SEEDS.map((seed) => playHockey(level, seed, hand).state);

  it("is beaten on Easy, more often than not, by a quick hand", () => {
    const played = games("easy", 900);
    expect(played.every((s) => s.over)).toBe(true);
    expect(played.filter((s) => s.score[0] === 7).length).toBeGreaterThan(3);
  });

  it("beats a slow hand", () => {
    for (const level of ["easy", "normal", "hard"] as const) expect(games(level, 200).filter((s) => s.score[1] === 7).length, level).toBe(6);
  });

  it("is harder to beat at each level, but not impossible", () => {
    const seeds = Array.from({ length: 30 }, (_, i) => i + 1);
    const margin = (level: Level) => seeds.slice(0, 12).reduce((sum, seed) => {
      const { score } = playHockey(level, seed, 350).state;
      return sum + score[0] - score[1];
    }, 0);
    expect(margin("easy")).toBeGreaterThan(margin("normal"));
    expect(margin("normal")).toBeGreaterThan(margin("hard"));
    expect(seeds.some((seed) => playHockey("hard", seed, 900).state.score[0] === 7)).toBe(true);
  });
});
