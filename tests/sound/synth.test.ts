import { describe, expect, it } from "vitest";
import { effects3d, type Effect3d } from "../../src/sound/effects3d";
import { frequency, parseVoice, tracks, voiceLength, type TrackName } from "../../src/sound/music";
import { defaultSoundSettings } from "../../src/sound/settings";
import { createSound } from "../../src/sound/synth";
import { FakeWindow } from "./fakeAudio";

function begin(settings = defaultSoundSettings) {
  const page = new FakeWindow();
  const sound = createSound(page as unknown as Window & typeof globalThis, settings);
  return { page, sound };
}

/** What a track should play in some seconds, worked out from its notes. */
function expected(name: TrackName, seconds: number) {
  const track = tracks[name];
  const eighth = 60 / track.bpm / 2;
  return track.voices.flatMap((v) => {
    const notes = [];
    for (let from = 0; from * eighth < seconds; from += voiceLength(v))
      for (const n of parseVoice(v))
        if ((from + n.start) * eighth < seconds)
          notes.push({ wave: v.wave, freq: n.freq, start: (from + n.start) * eighth, length: n.length * eighth * (v.hold ?? 0.9) });
    return notes;
  });
}

describe("the music player", () => {
  it.each(Object.keys(tracks) as TrackName[])("plays every note of %s in time, over and over", (name) => {
    const { page, sound } = begin();
    sound.music(name);
    expect(page.played).toEqual([]);
    page.press();
    const from = 0.05;
    page.wait(40);
    const sort = <T extends { wave?: string; start: number; freq?: number }>(notes: T[]) =>
      notes.sort((a, b) => a.start - b.start || a.freq! - b.freq! || a.wave!.localeCompare(b.wave!));
    const got = sort(page.played.filter((p) => p.kind === "tone" && p.start < 39.9));
    const want = sort(expected(name, 39.9 - from));
    expect(got).toHaveLength(want.length);
    want.forEach((w, i) => {
      expect(got[i].wave).toBe(w.wave);
      expect(got[i].freq).toBeCloseTo(w.freq, 6);
      expect(got[i].start).toBeCloseTo(w.start + from, 6);
      expect(got[i].end - got[i].start).toBeCloseTo(w.length + 0.01, 6);
    });
  });

  it("stops when asked, and when music is turned off, and starts again", () => {
    const { page, sound } = begin();
    sound.music("map");
    page.press();
    const silent = () => {
      const before = page.played.length;
      page.wait(5);
      return page.played.length === before;
    };
    expect(silent()).toBe(false);
    sound.set({ effects: true, music: false });
    expect(silent()).toBe(true);
    sound.set({ effects: true, music: true });
    expect(silent()).toBe(false);
    sound.music(null);
    expect(silent()).toBe(true);
  });
});

describe("a tune with a battle", () => {
  const tune = (danger: number) => ({ track: "forest3d", battle: "battle3d", danger }) as const;
  const start = (danger: number) => {
    const both = begin();
    both.sound.music(tune(danger));
    both.page.press();
    return both;
  };
  /** The loudness set for the track that a sound belongs to. */
  const levelOf = (page: FakeWindow, freq: number, wave: string) => page.played.find((p) => p.wave === wave && Math.abs(p.freq! - freq) < 0.01)!.node.path()[1].gain.changes;
  const lead = frequency("C5"), low = frequency("C2");

  it("plays both tracks, their first notes at the same moment", () => {
    const { page } = start(0);
    page.wait(1);
    for (const name of ["forest3d", "battle3d"] as const)
      for (const v of tracks[name].voices) {
        const [first] = parseVoice(v);
        const at = 0.05 + (first.start * 60) / tracks[name].bpm / 2;
        const played = page.played.some((p) => p.wave === v.wave && Math.abs(p.freq! - first.freq) < 0.01 && Math.abs(p.start - at) < 1e-6);
        expect(played, `${name}: ${v.notes.slice(0, 20)}`).toBe(true);
      }
  });

  it("fades between them without starting again", () => {
    const { page, sound } = start(0);
    page.wait(2);
    const before = page.played.length;
    for (const danger of [0.3, 0.31, 0.7, 1, 1]) sound.music(tune(danger));
    expect(page.played).toHaveLength(before);
    // Not for 0.31, which is too small a change, or for 1 again.
    expect(levelOf(page, lead, "square").slice(1).map(([how, v]) => [how, +v.toFixed(2)])).toEqual([
      ["towards", 0.7],
      ["towards", 0.3],
      ["towards", 0],
    ]);
    expect(levelOf(page, low, "square").slice(1).map((c) => c[1])).toEqual([0.3, 0.7, 1]);
    sound.music(tune(0));
    // It comes in quickly and goes gently.
    const changes = levelOf(page, low, "square");
    expect(changes[changes.length - 1][3]).toBeGreaterThan(5 * changes[1][3]!);
  });

  it("is still the battle when music is turned off in it and on again", () => {
    const { page, sound } = start(0);
    sound.music(tune(1));
    sound.set({ effects: true, music: false });
    page.wait(1);
    const before = page.played.length;
    sound.set({ effects: true, music: true });
    page.wait(1);
    const again = page.played.slice(before).find((p) => p.wave === "square" && Math.abs(p.freq! - low) < 0.01)!;
    expect(again.node.path()[1].gain.value).toBe(1);
    // And if the danger passed while it was off, it is calm.
    sound.set({ effects: true, music: false });
    sound.music(tune(0));
    const quiet = page.played.length;
    sound.set({ effects: true, music: true });
    page.wait(1);
    expect(page.played.slice(quiet).find((p) => Math.abs(p.freq! - low) < 0.01)!.node.path()[1].gain.value).toBe(0);
  });

  it("changes to another tune when the track is another", () => {
    const { page, sound } = start(0);
    page.wait(1);
    const before = page.played.length;
    sound.music("town3d");
    page.wait(3);
    const f5 = page.played.slice(before).some((p) => p.wave === "square" && Math.abs(p.freq! - frequency("F5")) < 0.01);
    expect(f5).toBe(true);
    expect(page.played.slice(before).some((p) => Math.abs((p.freq ?? 0) - low) < 0.01)).toBe(false);
  });
});

describe("the 3D world's effects", () => {
  it.each(Object.keys(effects3d) as Effect3d[])("%s can be heard", (name) => {
    const { page, sound } = begin();
    page.press();
    sound.play({ name, level: 3 });
    expect(page.played).toHaveLength(effects3d[name].length);
    for (const p of page.played) {
      expect(p.start).toBeGreaterThanOrEqual(0);
      expect(p.end).toBeGreaterThan(p.start);
      expect(p.freq).toBeGreaterThan(40);
      expect(p.freq).toBeLessThan(6000);
      const loudest = Math.max(...p.node.path()[0].gain.changes.map((c) => c[1]));
      expect(loudest).toBeGreaterThan(0.03);
      expect(loudest).toBeLessThan(0.3);
    }
  });

  it("rises with each half heart he sleeps back", () => {
    const { page, sound } = begin();
    page.press();
    sound.play({ name: "sleepHeart", level: 2 });
    sound.play({ name: "sleepHeart", level: 5 });
    expect(page.played.map((p) => Math.round(p.freq!))).toEqual([820, 1060]);
  });

  it("is silent with sound off", () => {
    const { page, sound } = begin({ effects: false, music: true });
    page.press();
    sound.play({ name: "jump" });
    expect(page.played).toEqual([]);
  });
});
