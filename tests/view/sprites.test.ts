import { describe, expect, it } from "vitest";
import { bossSprite } from "../../src/view/sprites";
import { regions } from "../../src/world";

describe("boss sprites", () => {
  it("has a boss for every region", () => {
    for (const r of regions) expect(bossSprite(r.id)).toMatch(/^<svg/);
    expect(() => bossSprite("nowhere")).toThrow();
  });

  it("gives the volcano its own boss", () => {
    expect(bossSprite("volcano")).not.toBe(bossSprite("forest"));
  });

  it("gives the sea and the ice mountain their own bosses", () => {
    expect(new Set(["forest", "volcano", "sea", "ice"].map(bossSprite)).size).toBe(4);
  });
});
