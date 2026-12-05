import { describe, expect, it } from "vitest";
import {
  bossConfig,
  burningTwist,
  changeTwist,
  deepWaterTwist,
  allReachable,
  landing,
  scatterIce,
  createRoom,
  defaultConfig,
  needsNewQuestion,
  refillBoard,
  roomTime,
  stars,
  wholeSeconds,
  scatter,
  goodLeft,
  step,
  swordReady,
  type Action,
  type GameEvent,
  type RoomState,
} from "../../src/game";
import type { Rng } from "../../src/rng";

/** Most tests here are laid out on the boss-sized 6 by 5 board. */
const B = { cols: 6, rows: 5 };
const base = { ...defaultConfig, board: B, correctSquares: 8 };

// "o" squares are correct answers, "x" squares are wrong ones.
const isCorrect = (c: string) => c === "o";

/** A board with correct answers at the given cells and wrong ones elsewhere. */
function room(good: number[], overrides: Partial<RoomState> = {}): RoomState {
  const cells = Array.from({ length: 30 }, (_, i) => (good.includes(i) ? "o" : "x"));
  return { ...createRoom({ cells, isCorrect }, 0, base), ...overrides };
}

/** An Rng that returns the given values in order, then 0.99. */
const seq = (...values: number[]): Rng => () => values.shift() ?? 0.99;

/** Apply actions in order at a fixed time, collecting every event. */
function run(state: RoomState, actions: Action[], now = 1000, rng: Rng = seq()) {
  const events: GameEvent[] = [];
  for (const a of actions) {
    const r = step(state, a, now, rng);
    state = r.state;
    events.push(...r.events);
  }
  return { state, events, types: events.map((e) => e.type) };
}

const munch: Action = { type: "munch" };
const right: Action = { type: "move", dir: "right" };
const down: Action = { type: "move", dir: "down" };

describe("room configs", () => {
  it("puts regular rooms on a 5 by 4 board with 6 correct, 5 deep-water and 4 ice squares", () => {
    expect(defaultConfig.board).toEqual({ cols: 5, rows: 4 });
    expect(defaultConfig.correctSquares).toBe(6);
    expect(defaultConfig.twistSquares).toEqual({ deepWater: 5, ice: 4 });
  });

  it("keeps boss rooms on the 6 by 5 board with 8 correct, 8 deep-water and 6 ice squares", () => {
    expect(bossConfig.board).toEqual({ cols: 6, rows: 5 });
    expect(bossConfig.correctSquares).toBe(8);
    expect(bossConfig.twistSquares).toEqual({ deepWater: 8, ice: 6 });
  });
});

describe("createRoom", () => {
  it("starts the player and monster in the corners of the room's own board", () => {
    const config = { ...defaultConfig, board: { cols: 5, rows: 4 } };
    const s = createRoom({ cells: Array(20).fill("x"), isCorrect }, 0, config);
    expect([s.player, s.monster]).toEqual([0, 19]);
    expect(run(s, [right, right, right, right, right]).state.player).toBe(4); // stops at the 5th column
  });

  it("starts with 3 hearts, an empty gauge, player top-left and monster bottom-right", () => {
    const s = room([1]);
    expect(s.hearts).toBe(3);
    expect(s.streak).toBe(0);
    expect(s.player).toBe(0);
    expect(s.monster).toBe(29);
    expect(s.over).toBe(false);
  });
});

describe("moving", () => {
  it("moves one square in a direction", () => {
    expect(run(room([1]), [right, down]).state.player).toBe(7);
  });

  it("does not move off the edge", () => {
    expect(run(room([1]), [{ type: "move", dir: "up" }]).state.player).toBe(0);
  });

  it("does not change the state it was given", () => {
    const s = room([0, 1]);
    run(s, [munch, right]);
    expect(s.player).toBe(0);
    expect(s.cells[0]).toBe("o");
  });
});

describe("munching", () => {
  it("eats a correct answer and fills one gauge segment", () => {
    const r = run(room([0, 1]), [munch]);
    expect(r.state.cells[0]).toBe("");
    expect(r.state.streak).toBe(1);
    expect(r.events).toEqual([{ type: "munchGood", cell: "o", streak: 1 }]);
    expect(goodLeft(r.state)).toBe(1);
  });

  it("does nothing on an empty square", () => {
    const r = run(room([0, 1]), [munch, munch]);
    expect(r.types).toEqual(["munchGood"]);
  });

  it("fills the sword gauge after 3 correct munches in a row", () => {
    const r = run(room([0, 1, 2, 3]), [munch, right, munch, right, munch]);
    expect(r.state.streak).toBe(3);
    expect(swordReady(r.state)).toBe(true);
  });

  it("keeps the gauge full on further correct munches", () => {
    const r = run(room([0, 1, 2, 3, 4]), [munch, right, munch, right, munch, right, munch]);
    expect(r.state.streak).toBe(3);
  });

  it("empties the gauge and loses a heart on a wrong munch", () => {
    const r = run(room([0, 1, 5]), [munch, right, munch, right, munch]);
    expect(r.state.streak).toBe(0);
    expect(r.state.hearts).toBe(2);
    expect(r.events.at(-1)).toEqual({ type: "munchBad", cell: "x" });
  });

  it("clears the room when the last correct answer is eaten", () => {
    const r = run(room([0, 1]), [munch, right, munch]);
    expect(r.types).toEqual(["munchGood", "munchGood", "roomClear"]);
    expect(r.state.over).toBe(true);
  });

  it("ends the game when the third heart is lost", () => {
    const r = run(room([5]), [munch, right, munch, right, munch]);
    expect(r.state.hearts).toBe(0);
    expect(r.state.over).toBe(true);
    expect(r.types.slice(-2)).toEqual(["munchBad", "gameOver"]);
  });

  it("ignores every action once the room is over", () => {
    const over = run(room([0]), [munch]).state;
    const r = run(over, [right, munch, { type: "tick" }], 10_000);
    expect(r.state).toBe(over);
    expect(r.events).toEqual([]);
  });
});

describe("meeting the monster", () => {
  it("costs a heart, sends the monster to the far corner and gives 2s of safety", () => {
    const r = run(room([20], { monster: 1 }), [right], 1000);
    expect(r.types).toEqual(["caught"]);
    expect(r.state.hearts).toBe(2);
    expect(r.state.monster).toBe(29); // farthest corner from square 1
    expect(r.state.invulnerableUntil).toBe(3000);
  });

  it("does not hurt again while still invulnerable", () => {
    const s = room([20], { monster: 1, invulnerableUntil: 3000 });
    const r = run(s, [right], 2999);
    expect(r.state.hearts).toBe(3);
    expect(r.state.monster).toBe(1);
  });

  it("swings the sword when the gauge is full: monster to far corner, stunned 3s, gauge empty", () => {
    const r = run(room([20], { monster: 1, streak: 3 }), [right], 1000);
    expect(r.types).toEqual(["swing"]);
    expect(r.state.hearts).toBe(3);
    expect(r.state.streak).toBe(0);
    expect(r.state.monster).toBe(29);
    expect(r.state.stunnedUntil).toBe(4000);
  });

  it("ignores contact with a stunned monster", () => {
    const s = room([20], { monster: 1, stunnedUntil: 4000 });
    expect(run(s, [right], 3999).types).toEqual([]);
  });

  it("can end the game", () => {
    const r = run(room([20], { monster: 1, hearts: 1 }), [right]);
    expect(r.types).toEqual(["caught", "gameOver"]);
    expect(r.state.over).toBe(true);
  });
});

describe("monster steps", () => {
  // Rooms start at game time 0, so the first monster step is due at 1600.
  const tick: Action = { type: "tick" };
  const beat = defaultConfig.monsterStepMs;

  it("waits a full beat before the first step", () => {
    const s = room([20]);
    const r = step(s, tick, beat - 1, seq(0));
    expect(r.state).toBe(s);
  });

  it("chases the player when the roll is under the chase chance", () => {
    const r = run(room([20]), [tick], beat, seq(defaultConfig.chaseChance - 0.01));
    expect(r.state.monster).toBe(23); // up from 29 ties with left; up wins
  });

  it("wanders to a random neighbor otherwise", () => {
    const r = run(room([20]), [tick], beat, seq(0.9, 0.6)); // neighbors of 29: [23, 28]
    expect(r.state.monster).toBe(28);
  });

  it("steps once per beat", () => {
    let s = room([20]);
    s = step(s, tick, beat, seq(0)).state;
    s = step(s, tick, beat + 1, seq(0)).state;
    expect(s.monster).toBe(23);
    s = step(s, tick, 2 * beat, seq(0)).state;
    expect(s.monster).toBe(17);
  });

  it("takes one step, not several, after missed beats", () => {
    const r = run(room([20]), [tick], 5 * beat, seq(0));
    expect(r.state.monster).toBe(23);
    expect(r.state.nextMonsterAt).toBe(6 * beat);
  });

  it("stays put while stunned, but keeps its beat", () => {
    const r = run(room([20], { stunnedUntil: 4000 }), [tick], 3999, seq(0));
    expect(r.state.monster).toBe(29);
    expect(r.state.nextMonsterAt).toBe(3 * beat);
  });

  it("catches the player by stepping onto them", () => {
    const r = run(room([20], { player: 23 }), [tick], beat, seq(0));
    expect(r.types).toEqual(["caught"]);
  });
});

describe("walking to a tapped square", () => {
  it("takes one step at once and keeps the target", () => {
    const r = run(room([20]), [{ type: "walkTo", cell: 14 }]);
    expect(r.state.player).toBe(6);
    expect(r.state.walkTarget).toBe(14);
  });

  it("steps every 180ms and stops once it arrives", () => {
    // Keep the monster out of the way.
    let s = run(room([20], { nextMonsterAt: Infinity }), [{ type: "walkTo", cell: 14 }]).state;
    const tickAt = (now: number) => (s = step(s, { type: "tick" }, now, seq()).state);
    tickAt(1179);
    expect(s.player).toBe(6);
    tickAt(1180);
    expect(s.player).toBe(12);
    tickAt(1360);
    tickAt(1540);
    expect(s.player).toBe(14);
    expect(s.walkTarget).toBeNull();
  });

  it("keeps walking while the player munches or uses the keys", () => {
    const r = run(room([20], { nextMonsterAt: Infinity }), [{ type: "walkTo", cell: 14 }, munch, right]);
    expect(r.state.walkTarget).toBe(14);
  });

  it("does nothing when the target is the player's own square", () => {
    const r = run(room([20]), [{ type: "walkTo", cell: 0 }]);
    expect(r.state.player).toBe(0);
    expect(r.state.walkTarget).toBeNull();
  });

  it("goes around the monster", () => {
    const r = run(room([20], { monster: 6 }), [{ type: "walkTo", cell: 14 }]);
    expect(r.state.player).toBe(1);
    expect(r.types).toEqual([]);
    expect(r.state.walkTarget).toBe(14);
  });

  it("waits beside a monster sitting on the target, then walks in once it leaves", () => {
    let s = run(room([20], { monster: 1, nextMonsterAt: Infinity }), [{ type: "walkTo", cell: 1 }]).state;
    expect(s.player).toBe(0);
    expect(s.walkTarget).toBe(1);
    s = step({ ...s, monster: 29 }, { type: "tick" }, 1180, seq()).state;
    expect(s.player).toBe(1);
    expect(s.walkTarget).toBeNull();
  });

  it("walks straight through a stunned monster", () => {
    const r = run(room([20], { monster: 6, stunnedUntil: 5000 }), [{ type: "walkTo", cell: 14 }]);
    expect(r.state.player).toBe(6);
  });

  it("stops when the monster catches Leo", () => {
    let s = run(room([20]), [{ type: "walkTo", cell: 14 }]).state; // 0 to 6
    const r = run({ ...s, monster: 7, nextMonsterAt: 1100 }, [{ type: "tick" }], 1100, seq(0));
    expect(r.types).toEqual(["caught"]);
    expect(r.state.walkTarget).toBeNull();
  });

  it("stops after a sword swing", () => {
    const r = run(room([20], { monster: 6, streak: 3 }), [{ type: "walkTo", cell: 14 }]);
    expect(r.types).toEqual(["swing"]);
    expect(r.state.walkTarget).toBeNull();
  });
});

describe("boss rooms", () => {
  const boss = (good: number[], overrides: Partial<RoomState> = {}) => {
    const cells = Array.from({ length: 30 }, (_, i) => (good.includes(i) ? "o" : "x"));
    return { ...createRoom({ cells, isCorrect }, 0, bossConfig), ...overrides };
  };

  it("start with the boss's HP", () => {
    expect(boss([1]).bossHp).toBe(3);
    expect(room([1]).bossHp).toBeNull();
  });

  it("take one HP per sword hit, still knocking the boss away and stunning it", () => {
    const r = run(boss([20], { monster: 1, streak: 3 }), [right], 1000);
    expect(r.events).toEqual([{ type: "swing" }, { type: "bossHit", hpLeft: 2 }]);
    expect(r.state.bossHp).toBe(2);
    expect(r.state.monster).toBe(29);
    expect(r.state.stunnedUntil).toBe(4000);
    expect(r.state.over).toBe(false);
  });

  it("are won by the last hit", () => {
    const r = run(boss([20], { monster: 1, streak: 3, bossHp: 1 }), [right], 1000);
    expect(r.types).toEqual(["swing", "bossHit", "bossDefeated"]);
    expect(r.state.over).toBe(true);
  });

  it("are not won by clearing the board: they ask for new answers", () => {
    const r = run(boss([0]), [munch]);
    expect(r.types).toEqual(["munchGood", "boardCleared"]);
    expect(r.state.over).toBe(false);
  });

  it("hurt like any monster when the sword is not ready", () => {
    const r = run(boss([20], { monster: 1 }), [right], 1000);
    expect(r.types).toEqual(["caught"]);
    expect(r.state.bossHp).toBe(3);
  });
});

describe("needsNewQuestion", () => {
  it("asks for a new board when the boss room runs out, or the boss takes a hit and stands", () => {
    expect(needsNewQuestion([{ type: "munchGood", cell: "o", streak: 1 }, { type: "boardCleared" }])).toBe(true);
    expect(needsNewQuestion([{ type: "swing" }, { type: "bossHit", hpLeft: 2 }])).toBe(true);
    expect(needsNewQuestion([{ type: "swing" }, { type: "bossHit", hpLeft: 0 }, { type: "bossDefeated" }])).toBe(false);
    expect(needsNewQuestion([{ type: "swing" }])).toBe(false);
    expect(needsNewQuestion([])).toBe(false);
  });
});

describe("refillBoard", () => {
  it("puts a new question on the board and keeps the rest", () => {
    const s = run(room([0, 1], { monster: 9, hearts: 2 }), [munch, right]).state;
    const isEven = (c: string) => +c % 2 === 0;
    const cells = Array.from({ length: 30 }, (_, i) => String(i));
    const r = refillBoard(s, { cells, isCorrect: isEven });
    expect(r.cells).toEqual(cells);
    expect(r.isCorrect("4")).toBe(true);
    expect([r.player, r.monster, r.hearts, r.streak]).toEqual([1, 9, 2, 1]);
  });

  it("leaves a finished room alone", () => {
    const over = run(room([0]), [munch]).state;
    expect(refillBoard(over, { cells: [], isCorrect })).toBe(over);
  });
});

describe("burning answers", () => {
  /** A Volcano room where the monster never moves, so only burning happens. */
  function burnRoom(cells: string[]): RoomState {
    const config = { ...base, burn: burningTwist, monsterStepMs: 1e9 };
    return createRoom({ cells, isCorrect }, 0, config);
  }
  const board = () => Array.from({ length: 30 }, (_, i) => (i % 2 ? "o" : "x"));
  const tick: Action = { type: "tick" };

  it("uses about 8s between glows and about 4s of glowing", () => {
    expect(burningTwist).toEqual({ everyMs: 8000, glowMs: 4000 });
  });

  it("lights one uneaten square that is not Leo's after about 8s", () => {
    const s = burnRoom(board());
    expect(run(s, [tick], 7999).state.glow).toBeNull();
    const r = run(s, [tick], 8000, seq(0));
    expect(r.state.glow).toEqual({ cell: 1, endsAt: 12000 }); // the first square that isn't Leo's (0)
    expect(r.events).toEqual([{ type: "burnStart", cell: 1 }]);
  });

  it("never lights an eaten square", () => {
    const cells = board().map((c, i) => (i === 7 || i === 9 ? c : ""));
    expect(run(burnRoom(cells), [tick], 8000, seq(0)).state.glow?.cell).toBe(7);
  });

  it("lights nothing when there is no other square to swap with", () => {
    const cells = board().map((c, i) => (i === 0 || i === 7 ? c : "")); // Leo is on 0
    const r = run(burnRoom(cells), [tick], 8000, seq(0));
    expect(r.state.glow).toBeNull();
    expect(r.events).toEqual([]);
    expect(r.state.nextBurnAt).toBe(16000);
  });

  it("swaps the glowing answer with another uneaten square after about 4s, doing no harm", () => {
    let s = run(burnRoom(board()), [tick], 8000, seq(0)).state; // square 1 ("o") glows
    const r = run(s, [tick], 12000, seq(0)); // partner: first uneaten square not 0 or 1, so 2 ("x")
    expect(r.events).toEqual([{ type: "burnSwap", from: 1, to: 2 }]);
    expect(r.state.cells[1]).toBe("x");
    expect(r.state.cells[2]).toBe("o");
    expect(r.state.glow).toBeNull();
    expect(r.state.hearts).toBe(s.hearts);
    expect(goodLeft(r.state)).toBe(goodLeft(s));
    s = r.state;
    expect(run(s, [tick], 15999).state.glow).toBeNull();
    expect(run(s, [tick], 16000, seq(0)).state.glow?.cell).toBe(1);
  });

  it("never swaps with Leo's square", () => {
    let s = run(burnRoom(board()), [tick], 8000, seq(4.5 / 29)).state; // square 5 glows
    s = run(s, [down], 9000).state; // Leo stands on square 6
    // Partners are 0–4, 7, 8, …: the sixth one is 7. Counting Leo's square, it would be 6.
    const r = run(s, [tick], 12000, seq(5.5 / 28));
    expect(r.events).toEqual([{ type: "burnSwap", from: 5, to: 7 }]);
    expect(r.state.cells[6]).toBe("x");
  });

  it("puts the glow out when Leo steps on it, so it swaps nothing", () => {
    const glowing = run(burnRoom(board()), [tick], 8000, seq(0)).state; // square 1 glows
    const standing = run(glowing, [right], 9000).state;
    expect(standing.glow).toBeNull();
    const r = run(standing, [tick], 12000, seq(0));
    expect(r.events).toEqual([]);
    expect(r.state.cells).toEqual(standing.cells);
  });

  it("puts the glow out when the room ends", () => {
    const cells = board().map((c, i) => (i === 1 ? "o" : c === "o" ? "x" : c)); // only square 1 is correct
    const glowing = run(burnRoom(cells), [tick], 8000, seq(2.5 / 29)).state; // square 3 glows
    expect(glowing.glow?.cell).toBe(3);
    const won = run(glowing, [right, munch], 9000);
    expect(won.types).toContain("roomClear");
    expect(won.state.glow).toBeNull();
  });

  it("never burns in rooms without the twist", () => {
    const s = createRoom({ cells: board(), isCorrect }, 0, { ...base, monsterStepMs: 1e9 });
    const r = run(s, [tick], 100000, seq(0));
    expect(r.state.glow).toBeNull();
    expect(r.events).toEqual([]);
  });

  it("drops a glow in progress when a boss wave refills the board", () => {
    const s = run(burnRoom(board()), [tick], 8000, seq(0)).state;
    expect(refillBoard(s, { cells: board(), isCorrect }).glow).toBeNull();
  });
});

describe("deep water", () => {
  const water = { cells: [1, 2, 7], wadeMs: 360 };
  /** A Sea room with deep water at 1, 2 and 7, where the monster never moves. */
  function seaRoom(): RoomState {
    const cells = Array.from({ length: 30 }, () => "x");
    return createRoom({ cells, isCorrect }, 0, { ...base, water, monsterStepMs: 1e9 });
  }
  const tick: Action = { type: "tick" };
  const left: Action = { type: "move", dir: "left" };

  it("starts at twice a tap-walk step", () => {
    expect(deepWaterTwist).toEqual({ wadeMs: 360 });
    expect(deepWaterTwist.wadeMs).toBe(2 * defaultConfig.walkStepMs);
  });

  it("lets Leo walk in at normal speed", () => {
    expect(run(seaRoom(), [right], 1000).state.player).toBe(1);
  });

  it("holds a step out of deep water until the wading is over, then takes it", () => {
    const inWater = run(seaRoom(), [right], 1000).state; // wading until 1360
    const pressed = run(inWater, [left], 1100).state;
    expect(pressed.player).toBe(1);
    expect(run(pressed, [tick], 1359).state.player).toBe(1);
    expect(run(pressed, [tick], 1360).state.player).toBe(0);
  });

  it("steps out at once when the wading is already over", () => {
    const inWater = run(seaRoom(), [right], 1000).state;
    expect(run(inWater, [left], 1400).state.player).toBe(0);
  });

  it("wades again in each deep square", () => {
    const inWater = run(seaRoom(), [right], 1000).state;
    const next = run(inWater, [right], 1400).state; // 1 to 2, both deep
    expect(next.player).toBe(2);
    expect(next.wadeUntil).toBe(1760);
    expect(run(next, [down], 1500).state.player).toBe(2);
  });

  it("keeps the last key pressed while wading", () => {
    const inWater = run(seaRoom(), [right], 1000).state;
    const pressed = run(inWater, [left, down], 1100).state;
    expect(run(pressed, [tick], 1360).state.player).toBe(7);
  });

  it("slows a tap-walk out of deep water too", () => {
    let s = run(seaRoom(), [{ type: "walkTo", cell: 4 }], 1000).state; // 0 to 1 at once
    expect(s.player).toBe(1);
    s = run(s, [tick], 1180).state; // a normal step would be due now
    expect(s.player).toBe(1);
    s = run(s, [tick], 1360).state;
    expect(s.player).toBe(2); // and 2 is deep too
    expect(run(s, [tick], 1720).state.player).toBe(3);
  });

  it("lets Leo munch while wading", () => {
    const inWater = run(seaRoom(), [right], 1000).state;
    expect(run(inWater, [munch], 1100).types).toEqual(["munchBad"]);
  });

  it("does not slow the monster", () => {
    const config = { ...base, water: { cells: [23, 17], wadeMs: 360 } };
    let s = createRoom({ cells: Array(30).fill("x"), isCorrect }, 0, config);
    s = run(s, [tick], 1600, seq(0)).state; // chases from 29 up to 23 (deep)
    expect(s.monster).toBe(23);
    expect(run(s, [tick], 3200, seq(0)).state.monster).toBe(17); // on the next beat
  });

  it("never slows Leo in rooms without it", () => {
    const s = run(room([1]), [right], 1000).state;
    expect(run(s, [right], 1001).state.player).toBe(2);
  });
});

describe("scatter", () => {
  it("picks different squares, sorted, never one to avoid", () => {
    const cells = scatter(Math.random, B, 8, [0, 29]);
    expect(cells).toHaveLength(8);
    expect(new Set(cells).size).toBe(8);
    expect(cells).toEqual([...cells].sort((a, b) => a - b));
    expect(cells).not.toContain(0);
    expect(cells).not.toContain(29);
  });

  it("uses the randomness it is given", () => {
    expect(scatter(seq(0, 0, 0), B, 3, [0])).toEqual([1, 2, 3]);
  });

  it("stays on the room's own board", () => {
    const small = { cols: 5, rows: 4 };
    expect(scatter(Math.random, small, 18, [0, 19])).toEqual([...Array(18).keys()].map((i) => i + 1));
  });
});

describe("ice", () => {
  /** An Ice Mountain room with ice at 1 and 8, where the monster never moves. */
  function iceRoom(ice: number[] = [1, 8], overrides: Partial<RoomState> = {}): RoomState {
    const cells = Array.from({ length: 30 }, () => "x");
    return { ...createRoom({ cells, isCorrect }, 0, { ...base, ice, monsterStepMs: 1e9 }), ...overrides };
  }
  const tick: Action = { type: "tick" };
  const left: Action = { type: "move", dir: "left" };
  const up: Action = { type: "move", dir: "up" };

  it("lets Leo step onto ice and stand there to munch", () => {
    const r = run(iceRoom(), [right, munch]);
    expect(r.state.player).toBe(1);
    expect(r.types).toEqual(["munchBad"]);
  });

  it("slides Leo one square further when he steps off ice", () => {
    expect(run(iceRoom(), [right, right]).state.player).toBe(3);
    expect(run(iceRoom(), [right, down]).state.player).toBe(13);
  });

  it("slides only one extra square, even onto more ice", () => {
    expect(run(iceRoom([1, 2, 3]), [right, right]).state.player).toBe(3);
  });

  it("stops at the edge", () => {
    expect(run(iceRoom([1]), [right, left]).state.player).toBe(0);
    expect(run(iceRoom([1]), [right, up]).state.player).toBe(1);
  });

  it("does not slide Leo off ordinary squares", () => {
    expect(run(iceRoom([1]), [down, right]).state.player).toBe(7);
  });

  it("counts sliding into the monster as contact, so a charged sword swings", () => {
    const r = run(iceRoom([1], { monster: 3, streak: 3 }), [right, right], 5000);
    expect(r.types).toContain("swing");
    expect(r.state.player).toBe(3);
  });

  it("stops the slide when Leo meets the monster on the way", () => {
    const r = run(iceRoom([1], { monster: 2 }), [right, right], 5000);
    expect(r.types).toEqual(["caught"]);
    expect(r.state.player).toBe(2);
  });

  it("slides a tap-walk too, and a slip ends the walk", () => {
    let s = run(iceRoom([1]), [{ type: "walkTo", cell: 5 }], 1000).state; // 0 to 1
    s = run(s, [tick], 1180).state; // off the ice: 1 to 2, sliding to 3
    expect(s.player).toBe(3);
    expect(s.walkTarget).toBeNull();
  });

  it("does not tap-walk into a slide that ends on the monster", () => {
    let s = run(iceRoom([1], { monster: 3, nextMonsterAt: Infinity }), [{ type: "walkTo", cell: 5 }], 1000).state; // 0 to 1
    const r = run(s, [tick], 1180);
    expect(r.types).toEqual([]);
    expect(r.state.player).not.toBe(3);
  });

  it("does not slide the monster", () => {
    const config = { ...base, ice: [23, 17] };
    let s = createRoom({ cells: Array(30).fill("x"), isCorrect }, 0, config);
    s = run(s, [tick], 1600, seq(0)).state; // 29 up to 23 (ice)
    expect(run(s, [tick], 3200, seq(0)).state.monster).toBe(17);
  });

  it("never slides Leo in rooms without it", () => {
    expect(run(room([1]), [right, right]).state.player).toBe(2);
  });
});

describe("ice placement", () => {
  it("finds where a step lands", () => {
    expect(landing(B, 7, "right", [])).toBe(8);
    expect(landing(B, 7, "right", [7])).toBe(9);
    expect(landing(B, 4, "right", [4])).toBe(5); // edge
    expect(landing(B, 5, "right", [5])).toBeNull();
  });

  it("spots a square that can only be slid past", () => {
    expect(allReachable(B, [], 0)).toBe(true);
    expect(allReachable(B, [2, 7, 9, 14], 0)).toBe(false); // 8 is ringed by ice
    expect(allReachable(B, [1, 6], 0)).toBe(true); // corners stop slides
  });

  it("follows the room's own edges", () => {
    const small = { cols: 5, rows: 4 };
    expect(landing(small, 3, "right", [3])).toBe(4); // edge of a 5-wide row
    expect(landing(small, 4, "down", [4])).toBe(14);
    expect(allReachable(small, [2, 6, 8, 12], 0)).toBe(false); // 7 is ringed by ice
    for (let i = 0; i < 200; i++) expect(allReachable(small, scatterIce(Math.random, small, 4, [0, 19], 0), 0)).toBe(true);
  });

  it("places ice so every square can be reached, away from the starts", () => {
    for (let i = 0; i < 200; i++) {
      const ice = scatterIce(Math.random, B, 6, [0, 29], 0);
      expect(ice).toHaveLength(6);
      expect(ice).not.toContain(0);
      expect(ice).not.toContain(29);
      expect(allReachable(B, ice, 0)).toBe(true);
    }
  });
});

describe("room time", () => {
  const tick: Action = { type: "tick" };
  const at = (state: RoomState, action: Action, now: number) => step(state, action, now, seq()).state;

  it("does not start until Leo's first move or munch", () => {
    const s = at(room([1]), tick, 500);
    expect(roomTime(s, 900)).toBe(0);
    expect(roomTime(at(s, right, 1000), 3500)).toBe(2500);
    expect(roomTime(at(s, munch, 1000), 3500)).toBe(2500);
    expect(roomTime(at(s, { type: "walkTo", cell: 3 }, 1000), 3500)).toBe(2500);
  });

  it("keeps counting from the first action, not later ones", () => {
    const s = at(at(room([1, 2]), right, 1000), right, 2000);
    expect(roomTime(s, 4000)).toBe(3000);
  });

  it("stops when the room is cleared", () => {
    const s = at(at(room([1]), right, 1000), munch, 4200);
    expect(s.over).toBe(true);
    expect(roomTime(s, 9000)).toBe(3200);
  });

  it("stops when the last heart is lost", () => {
    const s = at(at(room([1], { hearts: 1 }), munch, 1000), right, 9000);
    expect(s.over).toBe(true);
    expect(roomTime(s, 20000)).toBe(0);
    const later = at(at(room([5], { hearts: 1 }), right, 1000), munch, 2500);
    expect(later.over).toBe(true);
    expect(roomTime(later, 20000)).toBe(1500);
  });

  it("stops when the monster takes the last heart", () => {
    const s = at(room([5], { hearts: 1, monster: 2 }), right, 1000);
    expect(s.over).toBe(false);
    const caught = at(s, right, 1700);
    expect(caught.over).toBe(true);
    expect(roomTime(caught, 9000)).toBe(700);
  });

  it("stops when the boss is beaten", () => {
    const boss = room([5], { bossHp: 1, streak: base.swordStreak, monster: 2 });
    const s = at(at(boss, right, 1000), right, 2000);
    expect(s.over).toBe(true);
    expect(roomTime(s, 9000)).toBe(1000);
  });
});

describe("wholeSeconds", () => {
  it("rounds a time down to whole seconds", () => {
    expect([0, 999, 1000, 83_999].map(wholeSeconds)).toEqual([0, 0, 1, 83]);
  });
});

describe("stars", () => {
  it("gives 3 stars for a room won with no wrong munch and never caught", () => {
    const s = run(room([1]), [right, munch]).state;
    expect(s.over).toBe(true);
    expect(stars(s)).toBe(3);
  });

  it("gives 2 stars when the monster caught Leo but every munch was right", () => {
    const s = run(room([1], { monster: 1 }), [right, munch]).state;
    expect(s.hearts).toBe(2);
    expect(stars(s)).toBe(2);
  });

  it("gives 1 star after any wrong munch, even if Leo was never caught", () => {
    const s = run(room([1]), [munch, right, munch]).state;
    expect(s.over).toBe(true);
    expect(stars(s)).toBe(1);
  });

  it("counts mistakes across every wave of a boss fight", () => {
    let s = run(room([1], { bossHp: 2 }), [munch]).state;
    s = refillBoard(s, { cells: s.cells.map(() => "o"), isCorrect });
    expect(stars(s)).toBe(1);
  });
});

describe("changeTwist", () => {
  const water = { cells: [3, 4], wadeMs: deepWaterTwist.wadeMs };
  const none = { burn: null, water: null, ice: null };

  it("swaps the twist and keeps the board, positions, hearts, sword and boss HP", () => {
    const s = room([1, 2], { player: 7, monster: 20, hearts: 2, streak: 2, bossHp: 4 });
    const next = changeTwist(s, { ...none, ice: [9] }, 5000);
    expect(next.config).toEqual({ ...s.config, burn: null, water: null, ice: [9] });
    expect(next).toMatchObject({ cells: s.cells, player: 7, monster: 20, hearts: 2, streak: 2, bossHp: 4 });
  });

  it("leaves no glow, wading or tap-walk from the old twist", () => {
    const s = room([1], {
      config: { ...base, burn: burningTwist, water },
      glow: { cell: 1, endsAt: 6000 },
      nextBurnAt: 9000,
      wadeUntil: 5200,
      walkTarget: 12,
    });
    const next = changeTwist(s, none, 5000);
    expect(next).toMatchObject({ glow: null, nextBurnAt: Infinity, wadeUntil: 0, walkTarget: null });
    // With nothing left, ticking long after does nothing.
    expect(step({ ...next, nextMonsterAt: Infinity }, { type: "tick" }, 60000, seq()).events).toEqual([]);
  });

  it("makes a new burn wait its usual interval before the first glow", () => {
    const s = room([1, 2, 3]);
    const next = { ...changeTwist(s, { ...none, burn: burningTwist }, 5000), nextMonsterAt: Infinity };
    expect(next.nextBurnAt).toBe(5000 + burningTwist.everyMs);
    expect(step(next, { type: "tick" }, 12999, seq(0)).events).toEqual([]);
    expect(step(next, { type: "tick" }, 13000, seq(0)).events.map((e) => e.type)).toEqual(["burnStart"]);
  });

  it("slows Leo in the new deep water", () => {
    const s = changeTwist(room([]), { ...none, water: { cells: [1], wadeMs: 360 } }, 0);
    const wading = run(s, [right], 1000).state;
    expect(wading.wadeUntil).toBe(1360);
  });

  it("does nothing once the room is over", () => {
    const s = room([], { over: true });
    expect(changeTwist(s, none, 0)).toBe(s);
  });
});
