import { describe, expect, it } from "vitest";
import { defaultSoundSettings, loadSoundSettings, saveSoundSettings } from "../../src/sound/settings";

const fakeStorage = () => {
  const items = new Map<string, string>();
  return { getItem: (k: string) => items.get(k) ?? null, setItem: (k: string, v: string) => void items.set(k, v) };
};

describe("sound settings", () => {
  it("starts with everything on", () => {
    expect(loadSoundSettings(fakeStorage())).toEqual(defaultSoundSettings);
    expect(loadSoundSettings(undefined)).toEqual(defaultSoundSettings);
  });

  it("remembers what was saved", () => {
    const storage = fakeStorage();
    saveSoundSettings(storage, { effects: true, music: false });
    expect(loadSoundSettings(storage)).toEqual({ effects: true, music: false });
  });

  it("carries over settings from before the rename", () => {
    const storage = fakeStorage();
    storage.setItem("kanji-muncher/sound", JSON.stringify({ version: 1, effects: false, music: true }));
    expect(loadSoundSettings(storage)).toEqual({ effects: false, music: true });
  });

  it("ignores saves it cannot read", () => {
    const storage = fakeStorage();
    storage.setItem("legend-of-leo/sound", "{oops");
    expect(loadSoundSettings(storage)).toEqual(defaultSoundSettings);
    storage.setItem("legend-of-leo/sound", JSON.stringify({ version: 99, effects: false, music: false }));
    expect(loadSoundSettings(storage)).toEqual(defaultSoundSettings);
  });
});
