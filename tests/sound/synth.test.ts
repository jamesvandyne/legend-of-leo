import { describe, expect, it } from "vitest";
import { parseVoice, tracks, voiceLength, type TrackName } from "../../src/sound/music";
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
          notes.push({ wave: v.wave, freq: n.freq, start: (from + n.start) * eighth, length: n.length * eighth * 0.9 });
    return notes;
  });
}

const PICTURE_WORLD = Object.keys(tracks) as TrackName[];

describe("the music player", () => {
  it.each(PICTURE_WORLD)("plays every note of %s in time, over and over", (name) => {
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
