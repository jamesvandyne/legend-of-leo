import { describe, expect, it } from "vitest";
import { frequency, parseVoice, tracks, voiceLength } from "../../src/sound/music";

describe("music", () => {
  it("knows note frequencies", () => {
    expect(frequency("A4")).toBeCloseTo(440);
    expect(frequency("C4")).toBeCloseTo(261.63, 1);
    expect(frequency("G#5")).toBeCloseTo(frequency("Ab5"));
    expect(() => frequency("H2")).toThrow();
  });

  it("reads holds and rests", () => {
    const notes = parseVoice({ wave: "square", gain: 1, notes: "C4 - - . | E4 . G4 -" });
    expect(notes.map((n) => [n.start, n.length])).toEqual([
      [0, 3],
      [4, 1],
      [6, 2],
    ]);
  });

  it("has tracks whose voices are the same length and all parse", () => {
    for (const track of Object.values(tracks)) {
      const lengths = track.voices.map(voiceLength);
      expect(new Set(lengths).size).toBe(1);
      expect(lengths[0] % 8).toBe(0);
      for (const v of track.voices) expect(parseVoice(v).length).toBeGreaterThan(0);
    }
  });
});
