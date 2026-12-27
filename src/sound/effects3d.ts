// The 3D world's sound effects, as worked out in the prototype: each is a
// few notes that die away, some sliding up or down.

import type { Wave } from "./music";
import type { Tone } from "./synth";

/** The prototype played its effects straight to the speakers; here they go
 *  through the effects volume (see synth.ts), which is a lot lower. */
const LOUDNESS = 1 / 0.35;

/** One note: its frequency, seconds, wave and loudness, where it slides to,
 *  and how long after the start it comes. */
const note = (freq: number, dur: number, wave: Wave, loudness: number, to?: number, at = 0): Tone => ({
  wave,
  freq,
  to,
  at,
  dur,
  gain: loudness * LOUDNESS,
  fades: true,
});

/** Notes in a row, `every` seconds apart. */
const tune = (freqs: readonly number[], every: number, dur: number, wave: Wave, loudness: number): Tone[] =>
  freqs.map((freq, i) => note(freq, dur, wave, loudness, undefined, i * every));

const WIN = [523, 659, 784, 1046];
const GRUMBLE = note(160, 0.35, "sawtooth", 0.05, 110);
const HOP_ON = note(660, 0.12, "triangle", 0.05, 990);
const THROW = note(600, 0.12, "sawtooth", 0.04, 250);

export const effects3d = {
  // Getting about
  jump: [note(330, 0.18, "square", 0.05, 880)],
  land: [note(140, 0.08, "triangle", 0.07, 70)],
  /** A travel stone carries him off. */
  stone: [note(440, 0.5, "sine", 0.06, 1320)],
  door: [note(300, 0.15, "triangle", 0.06, 200)],
  elevator: [note(1318, 0.5, "sine", 0.06), note(1046, 0.7, "sine", 0.06, undefined, 0.22)],
  intoWater: [note(380, 0.18, "sine", 0.06, 160)],
  outOfWater: [note(520, 0.18, "sine", 0.06, 900)],
  /** Someone starts to talk to him: Mum and Dad's is brighter. */
  hello: [note(330, 0.1, "triangle", 0.05, 300)],
  helloFamily: [note(880, 0.08, "sine", 0.04, 990)],

  // Hearts
  hurt3d: [note(160, 0.25, "square", 0.07, 60)],
  lost: [note(300, 0.6, "triangle", 0.08, 60)],
  heart: [note(880, 0.12, "sine", 0.07, 1320)],
  gem: [note(1320, 0.08, "square", 0.04, 1760)],
  cookie: [note(700, 0.08, "triangle", 0.05, 900), note(900, 0.1, "triangle", 0.05, 1100, 0.12)],
  /** A half heart comes back in bed. `level` is how many he has now. */
  sleepHeart: [note(660, 0.25, "sine", 0.05, 990)],
  rested: [note(784, 0.3, "sine", 0.05)],
  cactus: [note(880, 0.06, "square", 0.05, 1400)],

  // Fighting
  sword: [note(900, 0.12, "sawtooth", 0.04, 200)],
  hit: [note(220, 0.1, "square", 0.06, 110)],
  foeBeaten: [note(660, 0.15, "triangle", 0.06, 1200)],
  /** Something hits the shield. */
  clang: [note(1400, 0.09, "square", 0.05, 900), note(1800, 0.12, "triangle", 0.04, 1200, 0.04)],
  bushCut: [note(500, 0.08, "triangle", 0.05, 300)],
  pickUp: [note(500, 0.08, "square", 0.04, 700)],
  throw: [THROW],
  rockBreaks: [note(180, 0.1, "square", 0.05, 90)],
  rockLands: [note(200, 0.06, "triangle", 0.05, 120)],
  rockSplash: [note(420, 0.15, "sine", 0.05, 180)],

  // Dokka
  dokkaShakes: [note(140, 0.35, "square", 0.05, 90)],
  dokkaCharges: [note(220, 0.25, "sawtooth", 0.04, 440)],
  dokkaBumps: [note(120, 0.15, "triangle", 0.05, 80)],

  // The Slime King
  kingComes: [note(110, 0.6, "sawtooth", 0.06, 55), note(98, 0.8, "square", 0.05, 49, 0.4)],
  kingSpits: [note(260, 0.18, "square", 0.06, 120), note(200, 0.15, "square", 0.05, 90, 0.09)],
  kingJumps: [note(180, 0.3, "sawtooth", 0.05, 360)],
  kingStomps: [note(80, 0.4, "square", 0.08, 40)],
  slimeSplat: [note(160, 0.1, "triangle", 0.05, 90)],
  bossBeaten: tune(WIN, 0.16, 0.25, "square", 0.06),
  allBeaten: tune(WIN.slice(0, 3), 0.12, 0.15, "square", 0.05),

  // The cobra
  cobraComes: [note(220, 0.9, "sawtooth", 0.05, 180), note(196, 1, "sawtooth", 0.04, 160, 0.5)],
  /** A dozen tiny notes at uneven heights, as breathy as a snake. */
  cobraHisses: [4210, 5630, 3340, 4890, 5910, 3720, 5170, 3090, 4560, 5480, 3930, 4730].map((freq, i) =>
    note(freq, 0.05, "sawtooth", 0.012, undefined, i * 0.035),
  ),
  cobraStrikes: [note(500, 0.12, "square", 0.05, 180)],
  cobraAsks: [note(700, 0.15, "square", 0.05, 300)],
  cobraBites: [note(160, 0.3, "square", 0.07, 60)],

  // Battles
  /** The picture closes in: a run up and down, then two low notes. */
  battleBegins: [...tune([392, 523, 659, 784, 659, 784, 988], 0.07, 0.09, "square", 0.05), note(196, 0.25, "square", 0.06, 165, 0.52)],
  battleAsks: [note(660, 0.07, "square", 0.04), note(880, 0.09, "square", 0.04, undefined, 0.07)],
  battleMisses: [note(294, 0.14, "triangle", 0.06), note(220, 0.22, "triangle", 0.06, 196, 0.14)],
  battleWon: tune([523, 523, 659, 784, 659, 784, 1046], 0.11, 0.16, "square", 0.05),
  battleFled: tune([784, 659, 523, 392], 0.06, 0.08, "triangle", 0.06),

  // Sophie, the ball and the rides
  bark: [note(560, 0.09, "square", 0.05, 300), note(620, 0.1, "square", 0.05, 320, 0.13)],
  ballBounces: [note(180, 0.05, "triangle", 0.05, 120)],
  ballHitsWall: [note(220, 0.05, "triangle", 0.04, 160)],
  /** Sophie has the ball in her mouth. */
  ballCaught: [note(700, 0.08, "sine", 0.05, 900)],
  ride: [HOP_ON],
  whee: [note(300, 0.7, "sine", 0.07, 900)],
  camelRide: [GRUMBLE, { ...HOP_ON, at: 0.25 }],
  camelPet: [GRUMBLE, note(140, 0.3, "sawtooth", 0.04, 90, 0.3)],
  camelOff: [note(440, 0.1, "triangle", 0.05, 330)],
  tumbleweed: [note(300, 0.08, "triangle", 0.04, 520)],

  // The city
  carHorn: [note(392, 0.18, "square", 0.04), note(330, 0.22, "square", 0.04, undefined, 0.19)],
  pigeon: [note(1350, 0.06, "triangle", 0.02, 700)],

  // Whack-a-Slime
  whackStart: tune(WIN.slice(0, 3), 0.12, 0.12, "square", 0.05),
  slimePops: [note(420, 0.05, "triangle", 0.03, 620)],
  goldSlimePops: [note(880, 0.05, "triangle", 0.03, 1320)],
  slimeWhacked: [note(740, 0.08, "square", 0.06, 1100)],
  goldSlimeWhacked: [note(1046, 0.08, "square", 0.06, 1568), note(1318, 0.1, "square", 0.05, undefined, 0.08)],
  whackOver: tune([784, 659, 523, 784, 1046], 0.13, 0.15, "square", 0.05),

  // Knock Down the Cans
  cansStart: [note(660, 0.1, "square", 0.05, 990)],
  canHit: [note(900, 0.06, "square", 0.05, 500)],
  canFalls: [note(620, 0.05, "square", 0.04, 300)],
  cansAllDown: tune(WIN, 0.14, 0.22, "square", 0.06),
  cansLeft: [note(300, 0.3, "triangle", 0.05, 200)],

  // Paddle Ball
  paddleServe: [note(660, 0.06, "square", 0.05)],
  paddleHit: [note(520, 0.05, "square", 0.06)],
  /** By the paddle on the right. */
  paddleHitRight: [note(440, 0.05, "square", 0.06)],
  paddleWall: [note(300, 0.03, "square", 0.04)],
  paddlePoint: [note(880, 0.2, "square", 0.05, 1320)],
  paddleMiss: [note(200, 0.2, "square", 0.05, 120)],

  // The claw machine
  clawDrops: [note(520, 0.08, "square", 0.05, 380)],
  clawGrabs: [note(300, 0.06, "square", 0.05, 420)],
  clawSlips: [note(220, 0.2, "triangle", 0.05, 120)],
  clawPrize: tune([...WIN, 1318], 0.11, 0.16, "square", 0.05),

  // Air hockey
  hockeyHit: [note(700, 0.03, "square", 0.05, 500)],
  hockeyWall: [note(400, 0.02, "square", 0.03)],
  hockeyGoal: [note(880, 0.25, "square", 0.06, 1320)],
  hockeyGoalAgainst: [note(220, 0.25, "square", 0.06, 110)],
  /** Paddle Ball or air hockey won. */
  gameWon: tune(WIN, 0.14, 0.2, "square", 0.05),
} satisfies Record<string, readonly Tone[]>;

export type Effect3d = keyof typeof effects3d;
