import { describe, expect, it } from "vitest";
import { leoSvg, pieceSvg } from "../../src/view/leo";
import { GEAR_KINDS, LOOKS, PLAIN_OUTFIT } from "../../src/world/gear";

describe("Leo's gear", () => {
  it("draws every piece, each different from the others of its kind", () => {
    for (const kind of GEAR_KINDS) {
      const drawn = LOOKS.map(({ id }) => pieceSvg({ kind, look: id }));
      for (const svg of drawn) expect(svg).not.toMatch(/undefined|NaN/);
      expect(new Set(drawn).size).toBe(LOOKS.length);
    }
  });

  it("gives every sword a blade to light up, in a group that swings", () => {
    for (const { id } of LOOKS) expect(leoSvg({ ...PLAIN_OUTFIT, sword: id })).toMatch(/class="sword">.*class="blade"/);
  });

  it("changes only the piece that is swapped", () => {
    const shield = /^<svg[^>]*>(.*)<\/svg>$/.exec(pieceSvg({ kind: "shield", look: "lion" }))![1];
    const mixed = leoSvg({ ...PLAIN_OUTFIT, hat: "ninja", shield: "lion" });
    expect(mixed).toContain(shield);
    for (const { id } of LOOKS) expect(pieceSvg({ kind: "clothes", look: id })).not.toContain(shield);
  });
});
