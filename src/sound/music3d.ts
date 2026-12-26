// The 3D world's tunes. They were worked out with the user in the prototype,
// so don't change their notes. All are eight bars at the same speed.

import type { Track, Voice } from "./music";

export type Track3d = "forest3d" | "town3d" | "city3d" | "desert3d" | "cobra3d" | "battle3d";

const BPM = 112;
/** A quiet tick between the beats. */
const TICKS = [0, 0.082];

const octaveUp = (notes: string) => notes.replace(/\d/g, (n) => String(Number(n) + 1));

/** A tune over a bass, with a soft pattern of short high notes. */
const calm = (lead: string, bass: string, pattern: string): Track => ({
  bpm: BPM,
  soft: true,
  ticks: TICKS,
  voices: [
    { wave: "square", gain: 0.175, hold: 0.92, notes: lead },
    { wave: "triangle", gain: 0.467, hold: 0.85, notes: bass },
    { wave: "triangle", gain: 0.07, hold: 0.5, notes: octaveUp(pattern) },
  ],
});

/** The lowest note of each bar of the battle theme. */
const BATTLE_ROOTS = ["C2", "C2", "G#2", "G#2", "A#2", "A#2", "G2", "G2"];
const everyBar = (bar: (root: string) => string) => BATTLE_ROOTS.map(bar).join(" | ");

/** A low pulse on every beat, stronger at the start of a bar, with a quick
 *  note an octave up in between. */
const battlePulse: Voice[] = [
  { wave: "square", gain: 0.21, hold: 1.1, notes: everyBar((n) => `${n} . ${n} . ${n} . ${n} .`) },
  { wave: "square", gain: 0.063, hold: 1.1, notes: everyBar((n) => `${n} . . . . . . .`) },
  { wave: "triangle", gain: 0.327, hold: 0.9, notes: octaveUp(everyBar((n) => `${n} . ${n} . ${n} . ${n} .`)) },
  { wave: "triangle", gain: 0.098, hold: 0.9, notes: octaveUp(everyBar((n) => `${n} . . . . . . .`)) },
  { wave: "triangle", gain: 0.163, hold: 0.4, notes: octaveUp(everyBar((n) => `. ${n} . ${n} . ${n} . ${n}`)) },
];

export const tracks3d: Record<Track3d, Track> = {
  // Calm but bouncy. The arcade plays it too.
  forest3d: calm(
    "C5 C5 D5 E5 G5 - - . | A5 G5 F5 - A4 - - . | D5 D5 E5 F5 A5 - - . | G5 - E5 - C5 - - . | " +
      "E5 E5 F5 G5 C6 - - . | A5 - G5 F5 A5 - - . | G5 F5 E5 D5 B4 - D5 - | C5 - - - - - . .",
    "C3 - C4 C3 - C3 C4 - | F2 - F3 F2 - F2 F3 - | G2 - G3 G2 - G2 G3 - | C3 - C4 C3 - C3 C4 - | " +
      "A2 - A3 A2 - A2 A3 - | F2 - F3 F2 - F2 F3 - | G2 - G3 G2 - G2 G3 - | C3 - C4 C3 - G2 C3 -",
    "C5 E5 G5 E5 C5 E5 G5 E5 | F4 A4 C5 A4 F4 A4 C5 A4 | G4 B4 D5 B4 G4 B4 D5 B4 | C5 E5 G5 E5 C5 E5 G5 E5 | " +
      "A4 C5 E5 C5 A4 C5 E5 C5 | F4 A4 C5 A4 F4 A4 C5 A4 | G4 B4 D5 B4 G4 B4 D5 B4 | C5 E5 G5 E5 C5 E5 G5 E5",
  ),
  // A stroll through the town, and in its houses and shops.
  town3d: calm(
    "F5 - A5 - C6 - A5 - | G5 - E5 - C5 - - . | D5 - F5 - A5 - G5 F5 | E5 - - - C5 - - . | " +
      "F5 - A5 - C6 - D6 C6 | A#5 - G5 - E5 - C5 - | D5 E5 F5 - G5 - E5 - | F5 - - - . . . .",
    "F2 - C3 - F2 - C3 - | C3 - G2 - C3 - G2 - | D2 - A2 - D2 - A2 - | C3 - G2 - C3 - G2 - | " +
      "F2 - C3 - F2 - C3 - | A#2 - F2 - C3 - G2 - | A#2 - - - C3 - - - | F2 - C3 - F2 - - .",
    "F4 A4 C5 A4 F4 A4 C5 A4 | E4 G4 C5 G4 E4 G4 C5 G4 | D4 F4 A4 F4 D4 F4 A4 F4 | E4 G4 C5 G4 E4 G4 C5 G4 | " +
      "F4 A4 C5 A4 F4 A4 C5 A4 | D4 F4 A#4 F4 E4 G4 C5 G4 | D4 F4 A#4 F4 E4 G4 C5 G4 | F4 A4 C5 A4 F4 A4 C5 A4",
  ),
  // Jazzy, over a walking bass, for the city, the hotel and the coffee shop.
  city3d: calm(
    "C5 - D#5 E5 G5 - E5 - | A5 - G5 - E5 - C5 - | D5 - F5 - A5 - G5 - | E5 - C5 - - - . . | " +
      "C5 - D#5 E5 G5 - A5 - | A#5 - A5 - G5 - E5 - | F5 - E5 - D5 - G4 - | C5 - - - . . . .",
    "C3 E3 G3 A3 A#3 A3 G3 E3 | F2 A2 C3 D3 D#3 D3 C3 A2 | G2 B2 D3 E3 F3 E3 D3 B2 | C3 E3 G3 A3 G3 E3 D3 C3 | " +
      "C3 E3 G3 A3 A#3 A3 G3 E3 | F2 A2 C3 D3 D#3 D3 C3 A2 | G2 B2 D3 E3 F3 E3 D3 B2 | C3 G2 A2 B2 C3 . . .",
    ". E4 . A#4 . E4 . A#4 | . A4 . D#5 . A4 . D#5 | . B4 . F5 . B4 . F5 | . E4 . G4 . C5 . G4 | " +
      ". E4 . A#4 . E4 . A#4 | . A4 . D#5 . A4 . D#5 | . B4 . F5 . B4 . F5 | . E4 . G4 . C5 . .",
  ),
  desert3d: calm(
    "E5 - F5 - G#5 - A5 - | B5 - A5 G#5 F5 - E5 - | E5 - F5 - G#5 - B5 - | C6 - B5 A5 G#5 - - . | " +
      "A5 - G#5 - F5 - E5 - | F5 G#5 F5 E5 D5 - E5 - | C5 - D5 - E5 - F5 - | E5 - - - . . . .",
    "E2 - B2 - E2 - B2 - | E2 - B2 - E2 - B2 - | F2 - C3 - F2 - C3 - | E2 - B2 - E2 - B2 - | " +
      "A2 - E3 - A2 - E3 - | D2 - A2 - E2 - B2 - | A2 - E2 - F2 - G#2 - | E2 - B2 - E2 - - .",
    ". E4 . B4 . E4 . B4 | . G#4 . B4 . G#4 . B4 | . F4 . C5 . F4 . C5 | . E4 . G#4 . B4 . G#4 | " +
      ". A4 . C5 . A4 . E5 | . D4 . F4 . E4 . G#4 | . A4 . C5 . F4 . G#4 | . E4 . B4 . E4 . .",
  ),
  // The desert's boss has a tune to himself, and no battle theme over it.
  cobra3d: calm(
    "D5 - D#5 F#5 G5 - F#5 D#5 | D5 - - . D5 D#5 D5 C5 | A#4 - C5 D5 D#5 - D5 C5 | D5 - - - . . A4 - | " +
      "D5 D#5 F#5 - G5 A5 G5 F#5 | D#5 - F#5 D#5 D5 - C5 - | A#4 C5 D5 D#5 D5 C5 A#4 A4 | D5 - - - - . . .",
    "D2 - A2 - D2 D2 A2 - | D2 - A2 - D2 D2 A2 - | G2 - D3 - G2 G2 D3 - | D2 - A2 - D2 D2 A2 - | " +
      "D2 - A2 - D2 D2 A2 - | D#2 - A#2 - D#2 D#2 A#2 - | G2 - D3 - A2 - A2 - | D2 - A2 - D2 - - .",
    "D4 . D4 . D4 D4 . D4 | D4 . D4 . D4 D4 . D4 | G4 . G4 . G4 G4 . G4 | D4 . D4 . D4 D4 . D4 | " +
      "D4 . D4 . D4 D4 . D4 | D#4 . D#4 . D#4 D#4 . D#4 | G4 . G4 . A4 . A4 . | D4 . D4 . D4 . . .",
  ),
  // When a monster is near, in the forest or the desert.
  battle3d: {
    bpm: BPM,
    soft: true,
    ticks: [0.093, 0.14],
    voices: [
      {
        wave: "square",
        gain: 0.163,
        hold: 0.9,
        notes:
          "C5 - D#5 - G5 - F5 D#5 | D5 - - - G4 - - . | G#4 - C5 - D#5 - D5 C5 | D5 - - - . . . . | " +
          "A#4 - D5 - F5 - D#5 D5 | D#5 - - - A#4 - - . | G4 - B4 - D5 - F5 D#5 | D5 - - - B4 - - .",
      },
      ...battlePulse,
    ],
  },
};
