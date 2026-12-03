import { describe, expect, it } from "vitest";
import type { GameEvent } from "../../src/game";
import { cuesFor } from "../../src/sound/cues";

const names = (events: GameEvent[], moved = false) =>
  cuesFor(events, { swordStreak: 3, moved }).map((c) => c.name);

describe("cuesFor", () => {
  it("is silent when nothing happened", () => {
    expect(names([])).toEqual([]);
  });

  it("steps when the player moves, but not into a hit or a swing", () => {
    expect(names([], true)).toEqual(["step"]);
    expect(names([{ type: "caught" }], true)).toEqual(["hurt"]);
    expect(names([{ type: "swing" }], true)).toEqual(["swing"]);
  });

  it("chomps higher with the streak, then rings when the sword is ready", () => {
    expect(cuesFor([{ type: "munchGood", cell: "日", streak: 2 }], { swordStreak: 3, moved: false })).toEqual([
      { name: "yum", level: 2 },
    ]);
    expect(names([{ type: "munchGood", cell: "日", streak: 3 }])).toEqual(["swordReady"]);
  });

  it("buzzes a wrong munch and plays game over after it", () => {
    expect(names([{ type: "munchBad", cell: "川" }, { type: "gameOver" }])).toEqual(["wrong", "gameOver"]);
  });

  it("plays fanfares for a clear and a boss win", () => {
    expect(names([{ type: "munchGood", cell: "日", streak: 1 }, { type: "roomClear" }])).toEqual(["yum", "clear"]);
    expect(names([{ type: "swing" }, { type: "bossHit", hpLeft: 0 }, { type: "bossDefeated" }])).toEqual([
      "swing",
      "victory",
    ]);
  });

  it("thuds on a boss hit and chimes a new wave", () => {
    expect(names([{ type: "swing" }, { type: "bossHit", hpLeft: 2 }])).toEqual(["swing", "bossHit"]);
    expect(names([{ type: "munchGood", cell: "日", streak: 1 }, { type: "boardCleared" }])).toEqual(["yum", "wave"]);
  });
});
