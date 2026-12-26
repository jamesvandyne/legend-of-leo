import { describe, expect, it } from "vitest";
import { fitTogether, placeBubbles, type Bubble } from "../../src/world3d/view/bubbles";

const bubble = (x: number, y: number, width = 200, height = 90): Bubble => ({ x, y, width, height });

/** Whether two placed bubbles cover any of each other. */
function overlap(all: Bubble[], screen: number): boolean {
  const [a, b] = placeBubbles(all, screen);
  return Math.abs(a.x - b.x) < (all[0].width + all[1].width) / 2 && a.y - all[0].height < b.y && b.y - all[1].height < a.y;
}

describe("speech bubbles", () => {
  it("are over whoever speaks", () => {
    expect(placeBubbles([bubble(300, 250)], 700)).toEqual([{ x: 300, y: 250 }]);
  });

  it("stay inside the picture", () => {
    const [left, right] = [placeBubbles([bubble(5, 20)], 700)[0], placeBubbles([bubble(695, 300)], 700)[0]];
    expect(left.x - 100).toBeGreaterThan(0);
    expect(left.y - 90).toBeGreaterThan(0);
    expect(right.x + 100).toBeLessThan(700);
  });

  it.each([350, 400, 60, 660])("go side by side when two speak at %i", (x) => {
    const pair = [bubble(x + 40, 250), bubble(x, 245)];
    expect(overlap(pair, 720)).toBe(false);
    const [right, left] = placeBubbles(pair, 720);
    expect(left.x).toBeLessThan(right.x);
    expect(left.x - 100).toBeGreaterThan(0);
    expect(right.x + 100).toBeLessThan(720);
  });

  it("don't fit side by side on a narrow screen", () => {
    expect(fitTogether([bubble(150, 200), bubble(200, 200)], 350)).toBe(false);
    expect(fitTogether([bubble(150, 200), bubble(200, 200)], 420)).toBe(true);
  });
});
