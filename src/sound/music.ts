// Background music as data. Each track is a few voices written one note
// per eighth note: a note name like "C5" or "F#3" starts a note, "-" holds
// the one before it and "." is a rest. "|" only marks bars for reading.
// All tunes here are original.

import { tracks3d, type Track3d } from "./music3d";

export type TrackName =
  | "map"
  | "room"
  | "boss"
  | "volcanoRoom"
  | "volcanoBoss"
  | "seaRoom"
  | "seaBoss"
  | "iceRoom"
  | "iceBoss"
  | "inkForest"
  | "inkVolcano"
  | "inkSea"
  | "inkIce"
  | Track3d;
export type Wave = "square" | "triangle" | "sawtooth" | "sine";

export interface Voice {
  wave: Wave;
  /** Loudness from 0 to 1, before the music volume. */
  gain: number;
  /** How much of its length each note sounds for: 0.9 if not given, which
   *  leaves a small gap so repeated notes stay separate. */
  hold?: number;
  notes: string;
}

export interface Track {
  bpm: number;
  /** Takes the edge off the notes and gives them a faint echo. */
  soft?: boolean;
  /** How loud a tick each eighth note has, over and over. */
  ticks?: readonly number[];
  voices: Voice[];
}

/** What to play: a track, and maybe a battle track in time with it. */
export interface Tune {
  readonly track: TrackName;
  readonly battle?: TrackName;
  /** From 0, only the track, to 1, only the battle. */
  readonly danger?: number;
}

export interface Note {
  /** Position in eighth notes from the start of the loop. */
  start: number;
  /** Length in eighth notes. */
  length: number;
  freq: number;
}

/** The Ink King's tune, which every phase of his fight plays its own way. */
const INK_THEME = "E5 . G5 F#5 E5 . B4 . | C5 - E5 D#5 E5 - - . | A4 . C5 B4 A4 . E5 . | F#5 - D#5 - B4 - - .";

export const tracks: Record<TrackName, Track> = {
  // Calm walk across the map.
  map: {
    bpm: 100,
    voices: [
      {
        wave: "triangle",
        gain: 0.5,
        notes: "E5 - - G5 C6 - B5 - | A5 - - G5 E5 - - - | F5 - - A5 G5 - E5 - | D5 - - - C5 - - -",
      },
      {
        wave: "triangle",
        gain: 0.45,
        notes: "C3 - - - G3 - - - | A2 - - - E3 - - - | F2 - - - C3 - - - | G2 - - - C3 - - -",
      },
    ],
  },
  // Bouncy tune for a forest room.
  room: {
    bpm: 132,
    voices: [
      {
        wave: "square",
        gain: 0.22,
        notes:
          "C5 - E5 G5 A5 - G5 E5 | F5 - A5 - G5 E5 C5 - | D5 - F5 A5 G5 - E5 C5 | D5 E5 D5 B4 C5 - - . | " +
          "E5 - G5 - C6 - B5 A5 | G5 - E5 - F5 - D5 - | E5 F5 G5 - A5 G5 F5 E5 | D5 - B4 - C5 - - .",
      },
      {
        wave: "triangle",
        gain: 0.5,
        notes:
          "C3 . G3 . C3 . G3 . | F3 . C4 . F3 . C4 . | D3 . A3 . G3 . D3 . | G3 . B3 . C3 . G2 . | " +
          "A2 . E3 . A2 . E3 . | E3 . B3 . D3 . A3 . | C3 . G3 . F3 . C4 . | G2 . D3 . C3 . G2 .",
      },
    ],
  },
  // Fast and tense, in a minor key.
  boss: {
    bpm: 160,
    voices: [
      {
        wave: "square",
        gain: 0.2,
        notes:
          "A4 C5 E5 A5 G5 E5 C5 E5 | F4 A4 C5 F5 E5 C5 A4 C5 | G4 B4 D5 G5 F5 D5 B4 D5 | E5 - G#5 - B5 - E5 .",
      },
      {
        wave: "sawtooth",
        gain: 0.18,
        notes:
          "A2 A2 A3 A2 A2 A2 A3 A2 | F2 F2 F3 F2 F2 F2 F3 F2 | G2 G2 G3 G2 G2 G2 G3 G2 | E2 E2 E3 E2 E2 E2 E3 E2",
      },
    ],
  },
  // Driving and hot, in D minor, for a Volcano room.
  volcanoRoom: {
    bpm: 140,
    voices: [
      {
        wave: "square",
        gain: 0.2,
        notes:
          "D5 - F5 - A5 G5 F5 E5 | D5 - A4 - C5 D5 - . | F5 - G5 A5 - G5 F5 D5 | E5 - C5 - D5 - - . | " +
          "A5 - C6 - B5 A5 G5 F5 | G5 - E5 - F5 G5 A5 - | Bb5 - A5 G5 F5 - E5 F5 | D5 - A4 - D5 - - .",
      },
      {
        wave: "triangle",
        gain: 0.55,
        notes:
          "D2 . D3 D2 A2 . D3 . | C2 . C3 C2 G2 . C3 . | F2 . F3 F2 C3 . F3 . | C2 . C3 C2 G2 . C3 . | " +
          "A2 . A3 A2 E3 . A3 . | C2 . C3 C2 G2 . C3 . | Bb1 . Bb2 Bb1 F2 . Bb2 . | D2 . D3 D2 A2 . D3 .",
      },
    ],
  },
  // The Volcano boss: fast, rumbling and dark.
  volcanoBoss: {
    bpm: 168,
    voices: [
      {
        wave: "square",
        gain: 0.2,
        notes: "E5 F5 E5 B4 E5 F5 G5 F5 | E5 - B4 - C5 - B4 . | G5 F5 E5 D5 C5 D5 E5 F5 | E5 - B5 - E6 - E5 .",
      },
      {
        wave: "sawtooth",
        gain: 0.16,
        notes:
          "E2 E2 E3 E2 E2 E2 F3 E2 | C2 C2 C3 C2 B1 B1 B2 B1 | D2 D2 D3 D2 C2 C2 C3 C2 | E2 E2 E3 E2 E2 E2 E3 E2",
      },
    ],
  },
  // Rolling like waves, in G major, for a Sea room.
  seaRoom: {
    bpm: 120,
    voices: [
      {
        wave: "square",
        gain: 0.18,
        notes:
          "G4 - B4 D5 - B4 E5 D5 | C5 - E5 G5 - E5 D5 - | B4 - D5 G5 - D5 C5 B4 | A4 - - . D5 - - . | " +
          "G4 - B4 D5 - G5 F#5 E5 | D5 - C5 B4 - A4 G4 - | E5 - D5 C5 - B4 A4 - | G4 - - . G4 - - .",
      },
      {
        wave: "triangle",
        gain: 0.5,
        notes:
          "G2 . D3 G3 B3 G3 D3 . | C3 . G3 C4 E4 C4 G3 . | G2 . D3 G3 B3 G3 D3 . | D3 . A3 D4 F#4 D4 A3 . | " +
          "G2 . D3 G3 B3 G3 D3 . | D3 . A3 D4 F#4 D4 A3 . | C3 . G3 C4 E4 C4 G3 . | G2 . D3 G3 B3 G3 G2 .",
      },
    ],
  },
  // The Sea boss: a stormy swell in B minor.
  seaBoss: {
    bpm: 160,
    voices: [
      {
        wave: "square",
        gain: 0.2,
        notes: "B4 D5 F#5 B5 A5 F#5 D5 F#5 | G4 B4 D5 G5 F#5 D5 B4 D5 | E5 F#5 G5 E5 F#5 - C#5 - | B4 - F#5 - B5 - B4 .",
      },
      {
        wave: "sawtooth",
        gain: 0.16,
        notes:
          "B1 B1 F#2 B1 B2 B1 F#2 B1 | G1 G1 D2 G1 G2 G1 D2 G1 | E2 E2 B2 E2 F#2 F#2 C#3 F#2 | B1 B1 F#2 B1 B2 B1 F#2 B1",
      },
    ],
  },
  // Bright bells in the cold, in A major, for an Ice Mountain room.
  iceRoom: {
    bpm: 112,
    voices: [
      {
        wave: "triangle",
        gain: 0.4,
        notes:
          "E6 - C#6 - A5 - C#6 E6 | D6 - B5 - G#5 - B5 D6 | C#6 - A5 - E5 - A5 C#6 | B5 - - . E5 - - . | " +
          "E6 - C#6 - A5 - F#6 E6 | D6 - B5 - E6 - D6 C#6 | B5 - A5 - G#5 - B5 - | A5 - - . A5 - - .",
      },
      {
        wave: "triangle",
        gain: 0.5,
        notes:
          "A2 . . . E3 . . . | E2 . . . B2 . . . | A2 . . . E3 . . . | E2 . . . G#2 . B2 . | " +
          "A2 . . . E3 . . . | E2 . . . B2 . . . | E2 . . . G#2 . B2 . | A2 . E3 . A3 . . .",
      },
    ],
  },
  // The Ice Mountain boss: a cold, driving blizzard in F# minor.
  iceBoss: {
    bpm: 164,
    voices: [
      {
        wave: "square",
        gain: 0.2,
        notes:
          "F#5 A5 C#6 F#6 E6 C#6 A5 C#6 | D5 F#5 A5 D6 C#6 A5 F#5 A5 | B4 D5 F#5 B5 A5 F#5 G#5 A5 | C#6 - G#5 - F5 - C#5 .",
      },
      {
        wave: "sawtooth",
        gain: 0.16,
        notes: "F#2 . F#2 F#3 . F#2 C#3 . | D2 . D2 D3 . D2 A2 . | B1 . B1 B2 . B1 F#2 . | C#2 . C#2 C#3 . C#2 G#2 .",
      },
    ],
  },
  // The Ink King's theme, sneaky in E minor, played four ways: one for
  // each phase of his fight. The forest's is plain and bouncy.
  inkForest: {
    bpm: 150,
    voices: [
      { wave: "square", gain: 0.2, notes: INK_THEME },
      {
        wave: "triangle",
        gain: 0.55,
        notes: "E2 . E3 . E2 . E3 . | C2 . C3 . C2 . C3 . | A1 . A2 . A1 . A2 . | B1 . B2 . B1 . D#3 .",
      },
    ],
  },
  // The volcano's: faster, over a rumbling bass.
  inkVolcano: {
    bpm: 168,
    voices: [
      { wave: "square", gain: 0.2, notes: INK_THEME },
      {
        wave: "sawtooth",
        gain: 0.16,
        notes:
          "E2 E2 E3 E2 E2 E2 E3 E2 | C2 C2 C3 C2 C2 C2 C3 C2 | A1 A1 A2 A1 A1 A1 A2 A1 | B1 B1 B2 B1 B1 B1 B2 B1",
      },
    ],
  },
  // The sea's: slower, over rolling arpeggios.
  inkSea: {
    bpm: 144,
    voices: [
      { wave: "square", gain: 0.18, notes: INK_THEME },
      {
        wave: "triangle",
        gain: 0.5,
        notes:
          "E3 B3 E4 B3 G3 B3 E4 B3 | C3 G3 C4 G3 E3 G3 C4 G3 | A2 E3 A3 E3 C3 E3 A3 E3 | B2 F#3 B3 F#3 D#3 F#3 B3 F#3",
      },
    ],
  },
  // The ice's: an octave up on cold bells, over long low notes.
  inkIce: {
    bpm: 160,
    voices: [
      {
        wave: "sine",
        gain: 0.35,
        notes: "E6 . G6 F#6 E6 . B5 . | C6 - E6 D#6 E6 - - . | A5 . C6 B5 A5 . E6 . | F#6 - D#6 - B5 - - .",
      },
      { wave: "triangle", gain: 0.55, notes: "E2 - - - E3 - - - | C2 - - - C3 - - - | A1 - - - A2 - - - | B1 - - - B2 - - -" },
      { wave: "square", gain: 0.08, notes: "B4 . . . B4 . . . | G4 . . . G4 . . . | E4 . . . E4 . . . | D#4 . . . F#4 . . ." },
    ],
  },
  ...tracks3d,
};

/** Each region's room and boss music, by region id. */
const REGION_MUSIC: Readonly<Record<string, Record<"room" | "boss", TrackName>>> = {
  forest: { room: "room", boss: "boss" },
  volcano: { room: "volcanoRoom", boss: "volcanoBoss" },
  sea: { room: "seaRoom", boss: "seaBoss" },
  ice: { room: "iceRoom", boss: "iceBoss" },
};

/** The music for a room or boss of a region. Free play (no region) uses the
 *  forest's room music. */
export function trackFor(kind: "room" | "boss", regionId: string | null): TrackName {
  const music = REGION_MUSIC[regionId ?? "forest"];
  if (!music) throw new Error(`No music for region "${regionId}"`);
  return music[kind];
}

const STEPS: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const NOTE = /^([A-G])(#|b)?(-?\d)$/;

/** Frequency in Hz of a note name such as "A4" (440) or "F#3". */
export function frequency(name: string): number {
  const m = NOTE.exec(name);
  if (!m) throw new Error(`Not a note: ${name}`);
  const shift = m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0;
  const midi = 12 * (Number(m[3]) + 1) + STEPS[m[1]] + shift;
  return 440 * 2 ** ((midi - 69) / 12);
}

/** The tokens of a voice, one per eighth note. */
const tokens = (notes: string) => notes.split(/\s+/).filter((t) => t && t !== "|");

/** Loop length of a voice in eighth notes. */
export function voiceLength(voice: Voice): number {
  return tokens(voice.notes).length;
}

/** A voice's notes with their start times and lengths. */
export function parseVoice(voice: Voice): Note[] {
  const notes: Note[] = [];
  tokens(voice.notes).forEach((t, i) => {
    if (t === "-") {
      const last = notes[notes.length - 1];
      if (last && last.start + last.length === i) last.length++;
    } else if (t !== ".") {
      notes.push({ start: i, length: 1, freq: frequency(t) });
    }
  });
  return notes;
}

/** The music for each phase of the Ink King's fight, by the phase's region id. */
const PHASE_MUSIC: Readonly<Record<string, TrackName>> = {
  forest: "inkForest",
  volcano: "inkVolcano",
  sea: "inkSea",
  ice: "inkIce",
};

/** The music for a phase of the Ink King's fight. */
export function phaseTrackFor(phaseId: string): TrackName {
  const name = PHASE_MUSIC[phaseId];
  if (!name) throw new Error(`No music for the Ink King's "${phaseId}" phase`);
  return name;
}
