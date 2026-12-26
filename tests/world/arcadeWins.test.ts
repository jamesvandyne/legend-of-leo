import { describe, expect, it } from "vitest";
import { addHockeyWin, addPaddleWin, addPrize } from "../../src/world/arcadeWins";
import { NO_FUN } from "../../src/world/progress";

describe("the arcade's wins", () => {
  it("count one more win at a game, and nothing else", () => {
    expect(addPaddleWin(addPaddleWin(NO_FUN))).toEqual({ ...NO_FUN, paddleWins: 2 });
    expect(addHockeyWin(NO_FUN)).toEqual({ ...NO_FUN, hockeyWins: 1 });
  });

  it("count the claw machine's prizes by kind", () => {
    const got = ["duck", "bear", "duck"].reduce(addPrize, NO_FUN);
    expect(got).toEqual({ ...NO_FUN, prizes: { duck: 2, bear: 1 } });
    expect(NO_FUN.prizes).toEqual({});
  });
});
