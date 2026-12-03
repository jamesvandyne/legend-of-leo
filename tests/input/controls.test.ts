import { describe, expect, it } from "vitest";
import { actionForKey } from "../../src/input/controls";

describe("actionForKey", () => {
  it("moves with the arrow keys", () => {
    expect(actionForKey("ArrowUp")).toEqual({ type: "move", dir: "up" });
    expect(actionForKey("ArrowDown")).toEqual({ type: "move", dir: "down" });
    expect(actionForKey("ArrowLeft")).toEqual({ type: "move", dir: "left" });
    expect(actionForKey("ArrowRight")).toEqual({ type: "move", dir: "right" });
  });

  it("munches with space", () => {
    expect(actionForKey(" ")).toEqual({ type: "munch" });
  });

  it("ignores other keys", () => {
    expect(actionForKey("a")).toBeNull();
    expect(actionForKey("Enter")).toBeNull();
  });
});
