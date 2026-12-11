import { describe, expect, it } from "vitest";
import { finalBoss, foundPieces, lanternCount, lanternPieces, overworld, pieceGained, placeStatus, type Place, type Region } from "../../src/world";

const region = (id: string): Region => ({
  id,
  rooms: [{ id: `${id}-1`, subject: "kanji" }],
  boss: { id: `${id}-boss`, ready: true, waves: ["kanji"] },
});

/** A world where all four boss places are built, plus the final area. */
const built: Place[] = [
  ...["a", "b", "c", "d"].map((id): Place => ({ id, kind: "region", region: region(id) })),
  { id: "final", kind: "final" },
  { id: "village", kind: "village" },
];
const allBosses = ["a-boss", "b-boss", "c-boss", "d-boss"];

describe("lantern pieces", () => {
  it("has one piece for each of the four boss places, none at the start", () => {
    expect(lanternPieces(overworld, [])).toEqual([false, false, false, false]);
  });

  it("gives a saved game that beat the forest boss the forest's piece", () => {
    expect(lanternPieces(overworld, ["forest-1", "forest-boss"])).toEqual([true, false, false, false]);
  });

  it("collects each place's piece when its boss is beaten", () => {
    expect(lanternPieces(built, ["c-boss", "a-boss"])).toEqual([true, false, true, false]);
  });

  it("tells when a clear found a piece, and how many there are now", () => {
    expect(pieceGained(built, ["a-boss"], ["a-boss", "d-boss"])).toEqual({ found: 2, total: 4 });
    expect(pieceGained(built, [], ["a-1"])).toBeNull();
    expect(pieceGained(built, ["a-boss"], ["a-boss", "a-boss"])).toBeNull();
  });

  it("counts the pieces found out of all of them", () => {
    expect(lanternCount(overworld, ["forest-boss"])).toEqual({ found: 1, total: 4 });
    expect(lanternCount(built, allBosses)).toEqual({ found: 4, total: 4 });
    expect(foundPieces(built, ["c-boss", "a-boss"]).map((p) => p.id)).toEqual(["a", "c"]);
  });

  it("has no piece in the final area or the village, even once the Ink King is beaten", () => {
    const every = ["forest-boss", "volcano-boss", "sea-boss", "ice-boss", finalBoss.id];
    expect(lanternPieces(overworld, every)).toEqual([true, true, true, true]);
    expect(placeStatus(overworld[4], every)).toBe("cleared");
  });
});
