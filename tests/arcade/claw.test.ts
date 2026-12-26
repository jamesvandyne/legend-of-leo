import { describe, expect, it } from "vitest";
import { BOX, CLAW_LEFT, CLAW_RIGHT, holdChance, newClawGame, stepClaw, type ClawEvent, type ClawState, type Prize } from "../../src/arcade/claw/rules";
import type { Rng } from "../../src/rng";
import { seededRng } from "../../src/world3d/rules/noise";

const FRAME = 1 / 60;
const prize = (more: Partial<Prize> = {}): Prize => ({ id: 1, kind: "bear", x: 300, y: 350, vx: 0, vy: 0, radius: 30, tilt: 0, won: false, ...more });
/** A machine with only these prizes, and the claw over `x`. */
const machine = (prizes: readonly Prize[], x = 300): ClawState => ({ ...newClawGame(() => 0.5), prizes, x });
/** Never lets a prize be dropped in, unless told to. */
const NEVER = 0.999;
const SURE = 0;

function run(state: ClawState, rng: Rng, seconds: number, push = 0) {
  const events: ClawEvent[] = [];
  for (let t = 0; t < seconds; t += FRAME) {
    const next = stepClaw(state, { push, drop: false }, FRAME, rng);
    state = next.state;
    events.push(...next.events);
  }
  return { state, events };
}
/** Drop the claw where it is, and wait for it to finish. */
function drop(state: ClawState, rng: Rng) {
  const first = stepClaw(state, { push: 0, drop: true }, FRAME, rng);
  const events = [...first.events];
  state = first.state;
  for (let t = 0; t < 30 && (state.stage !== "waiting" || state.prizes.some((p) => p.won)); t += FRAME) {
    const next = stepClaw(state, { push: 0, drop: false }, FRAME, rng);
    state = next.state;
    events.push(...next.events);
  }
  return { state, events, types: events.map((e) => e.type) };
}
/** Move the claw over a spot. */
function aim(state: ClawState, x: number, rng: Rng) {
  for (let t = 0; t < 5 && Math.abs(state.x - x) > 2; t += FRAME) state = stepClaw(state, { push: Math.sign(x - state.x), drop: false }, FRAME, rng).state;
  return state;
}

describe("the claw machine", () => {
  it("holds better the nearer the middle it closes", () => {
    expect(holdChance(0)).toBeCloseTo(0.9);
    expect(holdChance(0.3)).toBeLessThan(holdChance(0.1));
    expect(holdChance(1)).toBe(0.25);
  });

  it("carries a prize that holds to the chute, and gives it to Leo", () => {
    const { state, events } = drop(machine([prize()]), () => SURE);
    expect(events).toEqual([{ type: "dropped" }, { type: "gripped", kind: "bear" }, { type: "won", kind: "bear" }]);
    expect(state.x).toBe(CLAW_LEFT);
    expect(state.prizes.every((p) => p.id !== 1)).toBe(true);
  });

  it("lets a prize slip when the chance fails, back into the pile", () => {
    const { state, types } = drop(machine([prize()]), () => NEVER);
    expect(types).toEqual(["dropped", "gripped", "slipped"]);
    const back = run(state, () => NEVER, 2).state.prizes;
    expect(back).toHaveLength(1);
    expect(back[0].y).toBeCloseTo(BOX.floor - 30, 0);
    expect(state.held).toBeNull();
  });

  it("depends on the aim: the same luck holds from the middle and not from the side", () => {
    const luck = () => 0.7;
    expect(drop(machine([prize()]), luck).types).toContain("won");
    expect(drop(machine([prize()], 320), luck).types).toContain("slipped");
  });

  it("closes on nothing over an empty floor", () => {
    expect(drop(machine([prize()], 180), () => NEVER).types).toEqual(["dropped", "missed"]);
  });

  it("only moves and drops while it waits, and stays in the box", () => {
    expect(run(machine([]), () => NEVER, 5, -1).state.x).toBe(CLAW_LEFT);
    expect(run(machine([]), () => NEVER, 5, 1).state.x).toBe(CLAW_RIGHT);
    const going = stepClaw(machine([]), { push: 0, drop: true }, FRAME, () => NEVER).state;
    const after = stepClaw(going, { push: 1, drop: true }, FRAME, () => NEVER);
    expect(after.state.x).toBe(300);
    expect(after.events).toEqual([]);
  });

  it("tops itself up to eight prizes, only while the claw waits", () => {
    const { state } = run(machine([prize()]), seededRng(3), 20);
    expect(state.prizes).toHaveLength(8);
    expect(new Set(state.prizes.map((p) => p.id)).size).toBe(8);
    const busy = stepClaw(machine([]), { push: 0, drop: true }, FRAME, () => SURE).state;
    expect(busy.prizes).toHaveLength(0);
  });

  it("plays the same for the same seed, and drops prizes about as often as it should", () => {
    const play = (seed: number) => {
      const rng = seededRng(seed);
      let state = run(newClawGame(rng), rng, 2).state;
      let won = 0;
      for (let i = 0; i < 12; i++) {
        const { state: after, types } = drop(aim(state, state.prizes[i % state.prizes.length].x, rng), rng);
        state = run(after, rng, 2).state;
        won += types.includes("won") ? 1 : 0;
      }
      return won;
    };
    const won = [1, 2, 3, 4, 5].map(play);
    expect([1, 2, 3, 4, 5].map(play)).toEqual(won);
    const all = won.reduce((a, b) => a + b);
    expect(all).toBeGreaterThan(30);
    expect(all).toBeLessThan(60);
  });

  it("never leaves a prize where the claw can't get it", () => {
    for (const seed of [1, 2, 3]) {
      const rng = seededRng(seed);
      let state = run(newClawGame(rng), rng, 2).state;
      for (let i = 0; i < 40; i++) {
        state = run(drop(aim(state, CLAW_LEFT + rng() * (CLAW_RIGHT - CLAW_LEFT), rng), rng).state, rng, 4).state;
        // Let the last one dropped in settle.
        state = run(state, () => NEVER, 1.5).state;
        for (const p of state.prizes) {
          expect(p.x).toBeGreaterThan(BOX.chute);
          expect(p.x).toBeLessThan(BOX.width);
          expect(p.y).toBeLessThanOrEqual(BOX.floor);
          expect(Math.abs(Math.max(CLAW_LEFT, Math.min(CLAW_RIGHT, p.x)) - p.x)).toBeLessThan(p.radius * 0.9);
        }
        // Nothing hangs in the air: the highest can be picked straight up.
        const top = state.prizes.reduce((a, b) => (b.y < a.y ? b : a));
        const picked = drop(aim(state, Math.min(CLAW_RIGHT, top.x), () => NEVER), () => SURE);
        expect(picked.types).toContain("won");
      }
    }
  });
});
