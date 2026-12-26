import { describe, expect, it } from "vitest";
import { addPaddleWin, addPrize } from "../../src/world/arcadeWins";
import { NO_FUN } from "../../src/world/progress";

describe("the arcade's wins", () => {
  it("count one more win at Paddle Ball, and nothing else", () => {
    expect(addPaddleWin(addPaddleWin(NO_FUN))).toEqual({ ...NO_FUN, paddleWins: 2 });
  });

  it("count the claw machine's prizes by kind", () => {
    const got = ["duck", "bear", "duck"].reduce(addPrize, NO_FUN);
    expect(got).toEqual({ ...NO_FUN, prizes: { duck: 2, bear: 1 } });
    expect(NO_FUN.prizes).toEqual({});
  });
});
