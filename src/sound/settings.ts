// Whether sound effects and music are on, saved in localStorage apart from
// game progress. Versioned like progress: an unreadable save means defaults.

export interface SoundSettings {
  readonly effects: boolean;
  readonly music: boolean;
}

export type SettingsStorage = Pick<Storage, "getItem" | "setItem">;

const KEY = "legend-of-leo/sound";
/** Where settings lived when the game was called Kanji Muncher; still read so they carry over. */
const OLD_KEY = "kanji-muncher/sound";
const VERSION = 1;

export const defaultSoundSettings: SoundSettings = { effects: true, music: true };

export function loadSoundSettings(storage: SettingsStorage | undefined): SoundSettings {
  try {
    const s = JSON.parse(storage?.getItem(KEY) ?? storage?.getItem(OLD_KEY) ?? "null");
    if (s?.version === VERSION && typeof s.effects === "boolean" && typeof s.music === "boolean") {
      return { effects: s.effects, music: s.music };
    }
  } catch {
    // fall through to the defaults
  }
  return defaultSoundSettings;
}

export function saveSoundSettings(storage: SettingsStorage | undefined, s: SoundSettings): void {
  try {
    storage?.setItem(KEY, JSON.stringify({ version: VERSION, ...s }));
  } catch {
    // Storage unavailable: the setting lasts until the page is closed.
  }
}
