import { describe, expect, it } from "vitest";
import { addPaddleWin } from "../../src/world/arcadeWins";
import { NO_FUN } from "../../src/world/progress";

describe("the arcade's wins", () => {
  it("count one more win at Paddle Ball, and nothing else", () => {
    expect(addPaddleWin(addPaddleWin(NO_FUN))).toEqual({ ...NO_FUN, paddleWins: 2 });
  });
});
