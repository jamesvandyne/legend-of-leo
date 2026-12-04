import { describe, expect, it } from "vitest";
import type { GameEvent } from "../../src/game";
import { text } from "../../src/text";
import { placeName, regionText, strings, type RegionText } from "../../src/text/strings";
import { mapNewsMessage, messageFor, placesOpenedMessages } from "../../src/view/messages";
import { overworld } from "../../src/world";

const wrong = { en: text`wrong`, ja: text`ちがう` };
const ctx = { swordStreak: 3, explainWrong: () => wrong, region: regionText("forest") };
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
    expect(say({ type: "swing" }, { type: "bossHit", hpLeft: 2 })).toEqual([strings.bossHit(2), strings.newWave]);
    expect(say({ type: "swing" }, { type: "bossHit", hpLeft: 0 }, { type: "bossDefeated" })).toEqual([
      regionText("forest").bossDefeated,
    ]);
    expect(say({ type: "munchGood", cell: "日", streak: 1 }, { type: "boardCleared" })).toEqual([
      strings.newWave,
    ]);
  });

  it("reports the monster and the sword", () => {
    expect(say({ type: "caught" }, { type: "gameOver" })).toEqual([strings.caught, strings.gameOver]);
    expect(say({ type: "swing" })).toEqual([strings.swing]);
  });

  it("names the region whose boss was beaten", () => {
    const beaten = { en: text`You beat the second boss!`, ja: text`2つ目{め}のボスをたおしたよ！` };
    const second: RegionText = { ...regionText("forest"), bossDefeated: beaten };
    expect(messageFor([{ type: "bossDefeated" }], { ...ctx, region: second })).toEqual([beaten]);
  });
});

describe("mapNewsMessage", () => {
  it("uses the cleared region's words for its boss", () => {
    const waiting = { en: text`The second boss waits.`, ja: text`ボスがまっているよ。` };
    const second: RegionText = { ...regionText("forest"), bossWaiting: waiting };
    expect(mapNewsMessage("bossWaiting", second)).toBe(waiting);
    expect(mapNewsMessage("bossComingSoon", regionText("forest"))).toBe(regionText("forest").bossComingSoon);
    expect(mapNewsMessage("newRoomOpen", second)).toBe(strings.newRoomOpen);
    expect(mapNewsMessage("allRoomsCleared", second)).toBe(second.roomsCleared);
  });
});

describe("placesOpenedMessages", () => {
  it("names every opened place in one message", () => {
    const [, volcano, sea] = overworld;
    expect(placesOpenedMessages([volcano, sea])).toEqual([
      strings.placesOpened([placeName("volcano"), placeName("sea")]),
    ]);
    expect(placesOpenedMessages([])).toEqual([]);
  });
});
