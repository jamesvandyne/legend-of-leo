import { describe, expect, it } from "vitest";
import type { GameEvent } from "../../src/game";
import { text } from "../../src/text";
import { strings } from "../../src/text/strings";
import { messageFor } from "../../src/view/messages";

const wrong = { en: text`wrong`, ja: text`ちがう` };
const ctx = { swordStreak: 3, explainWrong: () => wrong };
const say = (...events: GameEvent[]) => messageFor(events, ctx);

describe("messageFor", () => {
  it("keeps the current message when nothing happened", () => {
    expect(say()).toBeNull();
  });

  it("cheers a correct munch, and says when the sword is ready", () => {
    expect(say({ type: "munchGood", cell: "日", streak: 2 })).toEqual([strings.yum]);
    expect(say({ type: "munchGood", cell: "日", streak: 3 })).toEqual([strings.swordGlowing]);
  });

  it("announces room clear instead of the munch", () => {
    expect(say({ type: "munchGood", cell: "日", streak: 1 }, { type: "roomClear" })).toEqual([
      strings.roomClear,
    ]);
  });

  it("explains a wrong munch, adding game over when it was the last heart", () => {
    expect(say({ type: "munchBad", cell: "川" })).toEqual([wrong]);
    expect(say({ type: "munchBad", cell: "川" }, { type: "gameOver" })).toEqual([
      wrong,
      strings.gameOver,
    ]);
  });

  it("reports boss hits, the win and new waves", () => {
    expect(say({ type: "swing" }, { type: "bossHit", hpLeft: 2 })).toEqual([strings.bossHit(2)]);
    expect(say({ type: "swing" }, { type: "bossHit", hpLeft: 0 }, { type: "bossDefeated" })).toEqual([
      strings.bossDefeated,
    ]);
    expect(say({ type: "munchGood", cell: "日", streak: 1 }, { type: "boardCleared" })).toEqual([
      strings.newWave,
    ]);
  });

  it("reports the monster and the sword", () => {
    expect(say({ type: "caught" }, { type: "gameOver" })).toEqual([strings.caught, strings.gameOver]);
    expect(say({ type: "swing" })).toEqual([strings.swing]);
  });
});
