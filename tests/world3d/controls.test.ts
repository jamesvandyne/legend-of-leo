import { describe, expect, it } from "vitest";
import { keysPush, stickPush } from "../../src/world3d/controls";

describe("keysPush", () => {
  it("points the way the held keys do", () => {
    expect(keysPush([])).toEqual({ x: 0, z: 0 });
    expect(keysPush(["ArrowRight"])).toEqual({ x: 1, z: 0 });
    expect(keysPush(["KeyW", "KeyA"])).toEqual({ x: -1, z: -1 });
  });

  it("cancels opposite keys, and counts two for the same way once", () => {
    expect(keysPush(["ArrowLeft", "ArrowRight", "ArrowDown"])).toEqual({ x: 0, z: 1 });
    expect(keysPush(["ArrowRight", "KeyD"])).toEqual({ x: 1, z: 0 });
  });

  it("ignores other keys", () => {
    expect(keysPush(["KeyQ", "ArrowUp"])).toEqual({ x: 0, z: -1 });
  });
});

describe("stickPush", () => {
  it("grows with the finger's distance, up to all the way", () => {
    expect(stickPush(20, 0)).toEqual({ x: 0.5, z: 0 });
    expect(stickPush(0, -40)).toEqual({ x: 0, z: -1 });
    const far = stickPush(300, 400);
    expect(far.x).toBeCloseTo(0.6);
    expect(far.z).toBeCloseTo(0.8);
  });
});
