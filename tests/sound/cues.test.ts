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

  it("lights a lantern pane at the end of each of the Ink King's phases", () => {
    const fight = { swordStreak: 3, moved: false, paneLitAt: [6, 4, 2, 0] };
    const at = (hpLeft: number) => cuesFor([{ type: "swing" }, { type: "bossHit", hpLeft }], fight).map((c) => c.name);
    expect(at(7)).toEqual(["swing", "bossHit"]);
    expect(at(6)).toEqual(["swing", "bossHit", "paneLit"]);
    const last = cuesFor([{ type: "swing" }, { type: "bossHit", hpLeft: 0 }, { type: "bossDefeated" }], fight);
    expect(last.map((c) => c.name)).toEqual(["swing", "paneLit", "victory"]);
    // Other bosses have no lantern.
    expect(names([{ type: "swing" }, { type: "bossHit", hpLeft: 2 }])).toEqual(["swing", "bossHit"]);
  });

  it("chimes for new kanji in the book once the room ends, after the end's tune", () => {
    const ctx = { swordStreak: 3, moved: false, newInBook: true };
    const last = (events: GameEvent[]) => cuesFor(events, ctx).at(-1)!;
    const clear = last([{ type: "munchGood", cell: "日", streak: 1 }, { type: "roomClear" }]);
    const victory = last([{ type: "bossHit", hpLeft: 0 }, { type: "bossDefeated" }]);
    const lost = last([{ type: "caught" }, { type: "gameOver" }]);
    for (const cue of [clear, victory, lost]) {
      expect(cue.name).toBe("newInBook");
      expect(cue.afterMs).toBeGreaterThan(1000);
    }
    expect(victory.afterMs).toBeGreaterThan(clear.afterMs!);
    // Nothing interrupts the room itself, and no new kanji means no chime.
    expect(cuesFor([{ type: "munchGood", cell: "日", streak: 1 }], ctx).map((c) => c.name)).toEqual(["yum"]);
    expect(names([{ type: "roomClear" }])).toEqual(["clear"]);
  });

  it("thuds on a boss hit and chimes a new wave", () => {
    expect(names([{ type: "swing" }, { type: "bossHit", hpLeft: 2 }])).toEqual(["swing", "bossHit"]);
    expect(names([{ type: "munchGood", cell: "日", streak: 1 }, { type: "boardCleared" }])).toEqual(["yum", "wave"]);
  });
});
