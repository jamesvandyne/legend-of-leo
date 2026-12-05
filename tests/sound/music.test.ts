import { describe, expect, it } from "vitest";
import { frequency, parseVoice, phaseTrackFor, trackFor, tracks, voiceLength } from "../../src/sound/music";
import { finalPhases, regions } from "../../src/world";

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

  it("gives the volcano its own room and boss music", () => {
    expect(trackFor("room", "volcano")).toBe("volcanoRoom");
    expect(trackFor("boss", "volcano")).toBe("volcanoBoss");
  });

  it("gives the sea its own room and boss music", () => {
    expect(trackFor("room", "sea")).toBe("seaRoom");
    expect(trackFor("boss", "sea")).toBe("seaBoss");
  });

  it("gives the ice mountain its own room and boss music", () => {
    expect(trackFor("room", "ice")).toBe("iceRoom");
    expect(trackFor("boss", "ice")).toBe("iceBoss");
  });

  it("keeps the forest and free play music", () => {
    expect(trackFor("room", "forest")).toBe("room");
    expect(trackFor("boss", "forest")).toBe("boss");
    expect(trackFor("room", null)).toBe("room");
  });

  it("has music for every region", () => {
    for (const r of regions) for (const kind of ["room", "boss"] as const) expect(tracks[trackFor(kind, r.id)]).toBeDefined();
    expect(() => trackFor("room", "nowhere")).toThrow();
  });

  it("gives each phase of the Ink King's fight its own music", () => {
    const names = finalPhases.map((p) => phaseTrackFor(p.id));
    expect(names).toEqual(["inkForest", "inkVolcano", "inkSea", "inkIce"]);
    for (const name of names) expect(tracks[name]).toBeDefined();
    expect(() => phaseTrackFor("nowhere")).toThrow();
  });
});
