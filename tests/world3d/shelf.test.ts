import { describe, expect, it } from "vitest";
import { lastBuilt } from "../../src/world3d/view/places/workshop";

describe("the workshop's shelf in 3D", () => {
  it("shows the kanji built last, newest first", () => {
    const built = { 森: "golden", 林: "built", 花: "built" } as const;
    expect(lastBuilt(built, 2)).toEqual(["花", "林"]);
    expect(lastBuilt(built, 8)).toEqual(["花", "林", "森"]);
    // Saved and loaded again, they are in the same order.
    expect(lastBuilt(JSON.parse(JSON.stringify(built)), 8)).toEqual(["花", "林", "森"]);
    expect(lastBuilt({}, 8)).toEqual([]);
  });
});
