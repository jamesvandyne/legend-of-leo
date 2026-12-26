// Chiptune-style sound made on the fly with the Web Audio API: no sound
// files, so the single-file build stays small and everything is original.
//
// Browsers only allow sound after the player has pressed or tapped
// something, so the audio context is made on the first key or pointer
// press; music asked for before then starts at that moment. Sound pauses
// while the tab is hidden, like the game clock.

import type { Cue } from "./cues";
import { effects3d } from "./effects3d";
import { parseVoice, tracks, voiceLength, type Note, type TrackName, type Tune, type Wave } from "./music";
import type { SoundSettings } from "./settings";

export interface Sound {
  play(cue: Cue): void;
  /** Start a looping track, or a tune whose danger may change as it plays, or
   *  stop the music with null. What is playing already just goes on. */
  music(music: TrackName | Tune | null): void;
  set(settings: SoundSettings): void;
}

const EFFECTS_VOLUME = 0.35;
const MUSIC_VOLUME = 0.12;
/** How far ahead music notes are scheduled, in seconds. */
const LOOKAHEAD = 0.25;
/** How quickly a battle track comes in, and how gently it goes, in seconds. */
const TO_BATTLE = 0.12;
const FROM_BATTLE = 0.9;
/** A change of danger smaller than this waits, so a fade is a few steps. */
const DANGER_STEP = 0.03;

export interface Tone {
  wave: Wave;
  /** Start frequency, and optionally where it slides to. */
  freq: number;
  to?: number;
  at: number;
  dur: number;
  gain?: number;
  /** Dies away from the start, like something plucked, instead of holding. */
  fades?: boolean;
}

interface Noise {
  at: number;
  dur: number;
  gain?: number;
  /** Band-pass filter frequency at the start and end, for a whoosh. */
  from: number;
  to: number;
}

/** Music that is on now. */
interface Playing {
  readonly tune: Tune;
  endanger(danger: number): void;
  stop(): void;
}

type Sfx = { tones?: readonly Tone[]; noises?: Noise[] };

/** A run of notes, one after another: [frequency, length in seconds]. */
function run(wave: Wave, notes: [number, number][], gain = 1, at = 0): Tone[] {
  let t = at;
  return notes.map(([freq, dur]) => {
    const tone = { wave, freq, at: t, dur, gain };
    t += dur;
    return tone;
  });
}

const C5 = 523.25, D5 = 587.33, E5 = 659.25, F5 = 698.46, G5 = 783.99, A5 = 880, B5 = 987.77;
const C6 = 1046.5, E6 = 1318.5, G6 = 1568, C7 = 2093;
const G4 = 392, Fs4 = 369.99, F4 = 349.23, E4 = 329.63, C4 = 261.63, G3 = 196, E3 = 164.81;

function effect(cue: Cue): Sfx {
  switch (cue.name) {
    case "step":
      return { tones: [{ wave: "triangle", freq: 180, to: 120, at: 0, dur: 0.05, gain: 0.5 }] };
    case "yum": {
      // A chomp that rises a little with each munch in a row.
      const up = 2 ** (((cue.level ?? 1) - 1) * 4 / 12);
      return {
        tones: run("square", [[E5 * up, 0.05], [A5 * up, 0.09]], 0.6),
        noises: [{ at: 0, dur: 0.04, gain: 0.3, from: 2000, to: 800 }],
      };
    }
    case "swordReady":
      return { tones: run("square", [[C6, 0.05], [E6, 0.05], [G6, 0.05], [C7, 0.18]], 0.5) };
    case "wrong":
      return { tones: run("square", [[220, 0.12], [E3, 0.25]], 0.7) };
    case "hurt":
      return {
        tones: [{ wave: "square", freq: 500, to: 90, at: 0, dur: 0.35, gain: 0.7 }],
        noises: [{ at: 0, dur: 0.15, gain: 0.5, from: 1200, to: 300 }],
      };
    case "swing":
      return {
        noises: [{ at: 0, dur: 0.22, gain: 0.8, from: 600, to: 5000 }],
        tones: [{ wave: "square", freq: 800, to: 1800, at: 0.02, dur: 0.12, gain: 0.3 }],
      };
    case "bossHit":
      return {
        tones: [{ wave: "square", freq: 220, to: 55, at: 0.08, dur: 0.4, gain: 0.8 }],
        noises: [{ at: 0.08, dur: 0.25, gain: 0.7, from: 800, to: 150 }],
      };
    case "paneLit":
      // A warm, glassy shimmer after the hit's thud.
      return {
        tones: [
          ...run("triangle", [[G5, 0.08], [C6, 0.08], [E6, 0.08], [G6, 0.3]], 0.7, 0.35),
          ...run("square", [[C7, 0.25]], 0.15, 0.59),
        ],
      };
    case "wave":
      return { tones: run("square", [[C5, 0.08], [D5, 0.08], [E5, 0.08], [G5, 0.2]], 0.5) };
    case "clear":
      return {
        tones: [
          ...run("square", [[C5, 0.1], [E5, 0.1], [G5, 0.1], [C6, 0.12], [G5, 0.1], [C6, 0.45]], 0.5, 0.15),
          ...run("triangle", [[C4, 0.4], [G3, 0.17], [C4, 0.5]], 1, 0.15),
        ],
      };
    case "victory":
      return {
        tones: [
          ...run("square", [[G5, 0.12], [G5, 0.12], [G5, 0.12], [E5, 0.36], [F5, 0.36], [G5, 0.24], [F5, 0.12], [G5, 0.7]], 0.5, 0.2),
          ...run("triangle", [[C4, 0.36], [C4, 0.36], [F4, 0.36], [G4, 0.36], [C4, 0.82]], 1, 0.2),
          ...run("square", [[E6, 0.06], [G6, 0.06], [C7, 0.3]], 0.3, 2.4),
        ],
      };
    case "gameOver":
      return { tones: run("triangle", [[G4, 0.3], [Fs4, 0.3], [F4, 0.3], [E4, 0.8]], 1, 0.3) };
    case "start":
      return { tones: run("square", [[G5, 0.07], [C6, 0.14]], 0.45) };
    case "select":
      return { tones: run("square", [[B5, 0.04]], 0.35) };
    case "star": {
      // A bright chime, a step higher for each star.
      const up = [1, 2 ** (4 / 12), 2 ** (7 / 12)][(cue.level ?? 1) - 1] ?? 1;
      return {
        tones: [
          ...run("square", [[E6 * up, 0.05], [G6 * up, 0.16]], 0.35),
          ...run("triangle", [[C6 * up, 0.22]], 0.6),
        ],
      };
    }
    case "newInBook":
      // A temple bell answered by a rising sparkle.
      return {
        tones: [
          ...run("triangle", [[G5, 0.5]], 0.8),
          ...run("square", [[D5 * 2, 0.07], [G6, 0.07], [B5 * 2, 0.07], [D5 * 4, 0.3]], 0.3, 0.12),
        ],
      };
    case "trade":
      // Two coins down, then a little flourish.
      return {
        tones: [
          ...run("square", [[B5, 0.06], [E6, 0.18]], 0.4),
          ...run("square", [[G5, 0.07], [C6, 0.07], [E6, 0.07], [G6, 0.25]], 0.4, 0.3),
        ],
      };
    case "splash":
      // Water rushing under the wheel, then drops that ring upwards.
      return {
        noises: [
          { at: 0, dur: 0.7, gain: 0.6, from: 400, to: 2400 },
          { at: 0.55, dur: 0.6, gain: 0.5, from: 3000, to: 500 },
        ],
        tones: run("triangle", [[G5, 0.1], [C6, 0.1], [E6, 0.1], [G6, 0.35]], 0.7, 0.5),
      };
    case "bake":
      // The oven door, a warm whoosh, then a bright "ding!".
      return {
        noises: [{ at: 0, dur: 0.35, gain: 0.4, from: 300, to: 1200 }],
        tones: [
          ...run("triangle", [[C5, 0.08], [E5, 0.08], [G5, 0.12]], 0.7, 0.2),
          ...run("square", [[C7, 0.05], [G6, 0.3]], 0.25, 0.5),
        ],
      };
    case "hammer":
      // Two taps of a wooden mallet, then a bright chime.
      return {
        noises: [
          { at: 0, dur: 0.06, gain: 0.7, from: 1800, to: 400 },
          { at: 0.16, dur: 0.08, gain: 0.8, from: 2000, to: 300 },
        ],
        tones: [
          ...run("triangle", [[G4, 0.06]], 0.8),
          ...run("triangle", [[C5, 0.08]], 0.9, 0.16),
          ...run("square", [[E6, 0.06], [G6, 0.06], [C7, 0.25]], 0.3, 0.32),
        ],
      };
    case "newBest":
      return { tones: run("square", [[C6, 0.07], [E6, 0.07], [G6, 0.07], [C7, 0.07], [G6, 0.07], [C7, 0.3]], 0.4) };
    case "sleepHeart": {
      const up = 1 + ((cue.level ?? 0) * 80) / 660;
      return { tones: effects3d.sleepHeart.map((t) => ({ ...t, freq: t.freq * up, to: t.to! * up })) };
    }
    default:
      return { tones: effects3d[cue.name] };
  }
}

export function createSound(target: Window & typeof globalThis, initial: SoundSettings): Sound {
  // Older Safari only has the prefixed name.
  const AudioCtx: typeof AudioContext | undefined =
    target.AudioContext ?? (target as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  let settings = initial;
  let ctx: AudioContext | null = null;
  let effectsBus: GainNode;
  let musicBus: GainNode;
  let noiseBuffer: AudioBuffer;
  let wanted: Tune | null = null;
  let playing: Playing | null = null;

  function unlock() {
    if (!AudioCtx) return;
    const c = ctx ?? new AudioCtx();
    if (!ctx) {
      ctx = c;
      effectsBus = c.createGain();
      musicBus = c.createGain();
      effectsBus.connect(c.destination);
      musicBus.connect(c.destination);
      noiseBuffer = c.createBuffer(1, c.sampleRate, c.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      applySettings();
    }
    if (c.state === "suspended" && !target.document.hidden) void c.resume();
    syncMusic();
  }
  target.addEventListener("pointerdown", unlock, true);
  // iOS 12 has no pointer events, and only lets audio start on touchend.
  target.addEventListener("touchend", unlock, true);
  target.addEventListener("mousedown", unlock, true);
  target.addEventListener("keydown", unlock, true);
  target.document.addEventListener("visibilitychange", () => {
    if (!ctx) return;
    if (target.document.hidden) void ctx.suspend();
    else void ctx.resume();
  });

  function applySettings() {
    if (!ctx) return;
    effectsBus.gain.value = settings.effects ? EFFECTS_VOLUME : 0;
    musicBus.gain.value = MUSIC_VOLUME;
  }

  function tone(dest: AudioNode, t: Tone, now: number) {
    const c = ctx!;
    const start = now + t.at;
    const end = start + t.dur;
    const osc = c.createOscillator();
    osc.type = t.wave;
    osc.frequency.setValueAtTime(t.freq, start);
    if (t.to) osc.frequency.exponentialRampToValueAtTime(t.to, end);
    const env = c.createGain();
    const peak = t.gain ?? 1;
    env.gain.setValueAtTime(0, start);
    env.gain.linearRampToValueAtTime(peak, start + 0.005);
    if (t.fades) env.gain.exponentialRampToValueAtTime(0.001, end);
    else {
      env.gain.setValueAtTime(peak, Math.max(start + 0.005, end - 0.03));
      env.gain.linearRampToValueAtTime(0, end);
    }
    // Not chained: older Safari's connect() returns nothing.
    osc.connect(env);
    env.connect(dest);
    osc.start(start);
    osc.stop(end + 0.01);
  }

  function noise(dest: AudioNode, n: Noise, now: number) {
    const c = ctx!;
    const start = now + n.at;
    const end = start + n.dur;
    const src = c.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = c.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(n.from, start);
    filter.frequency.exponentialRampToValueAtTime(n.to, end);
    const env = c.createGain();
    env.gain.setValueAtTime(n.gain ?? 1, start);
    env.gain.linearRampToValueAtTime(0, end);
    src.connect(filter);
    filter.connect(env);
    env.connect(dest);
    src.start(start);
    src.stop(end);
  }

  /** A tick as quick as a brushed cymbal. */
  function tick(dest: AudioNode, gain: number, at: number) {
    const c = ctx!;
    const src = c.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = c.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = 6000;
    const env = c.createGain();
    env.gain.setValueAtTime(gain, at);
    env.gain.exponentialRampToValueAtTime(0.001, at + 0.04);
    src.connect(filter);
    filter.connect(env);
    env.connect(dest);
    src.start(at);
    src.stop(at + 0.05);
  }

  /** Plays a track over and over into `dest`, from a moment on. Call what it
   *  gives back often, with the moment to schedule notes up to. */
  function loop(name: TrackName, dest: AudioNode, from: number): (until: number) => void {
    const track = tracks[name];
    const eighth = 60 / track.bpm / 2;
    const voices = track.voices.map((v) => ({ voice: v, notes: parseVoice(v), length: voiceLength(v) }));
    // Each voice remembers the next note it has not scheduled yet.
    const next = voices.map(() => ({ loop: 0, index: 0 }));
    const ticks = track.ticks ?? [];
    let nextTick = 0;
    return (until) => {
      voices.forEach((v, i) => {
        if (!v.notes.length) return;
        const pos = next[i];
        for (;;) {
          const note: Note = v.notes[pos.index];
          const at = from + (pos.loop * v.length + note.start) * eighth;
          if (at > until) break;
          const dur = note.length * eighth * (v.voice.hold ?? 0.9);
          tone(dest, { wave: v.voice.wave, freq: note.freq, at: 0, dur, gain: v.voice.gain }, at);
          if (++pos.index === v.notes.length) {
            pos.index = 0;
            pos.loop++;
          }
        }
      });
      for (; ticks.length && from + nextTick * eighth <= until; nextTick++) {
        const gain = ticks[nextTick % ticks.length];
        if (gain) tick(dest, gain, from + nextTick * eighth);
      }
    };
  }

  /** The way into `dest` for soft tracks: duller, with an echo three notes
   *  behind. Gives back the way in and how to take it all apart. */
  function soften(dest: AudioNode, bpm: number): { into: AudioNode; end(): void } {
    const c = ctx!;
    const dull = c.createBiquadFilter();
    dull.type = "lowpass";
    dull.frequency.value = 2800;
    const echo = c.createDelay();
    echo.delayTime.value = (3 * 60) / bpm / 2;
    const again = c.createGain();
    again.gain.value = 0.22;
    const faint = c.createGain();
    faint.gain.value = 0.15;
    dull.connect(dest);
    dull.connect(echo);
    echo.connect(again);
    again.connect(echo);
    echo.connect(faint);
    faint.connect(dest);
    return {
      into: dull,
      end() {
        for (const node of [dull, echo, again, faint]) node.disconnect();
      },
    };
  }

  function startTune(tune: Tune): Playing {
    const c = ctx!;
    const bus = c.createGain();
    bus.connect(musicBus);
    const { bpm, soft } = tracks[tune.track];
    const softened = soft ? soften(bus, bpm) : null;
    const from = c.currentTime + 0.05;
    const parts = [tune.track, ...(tune.battle ? [tune.battle] : [])].map((name) => {
      const level = c.createGain();
      level.connect(softened?.into ?? bus);
      return { level, play: loop(name, level, from) };
    });
    let danger = tune.danger ?? 0;
    parts[0].level.gain.value = 1 - danger;
    if (parts[1]) parts[1].level.gain.value = danger;
    const schedule = () => parts.forEach((p) => p.play(c.currentTime + LOOKAHEAD));
    schedule();
    const timer = target.setInterval(schedule, 50);
    return {
      tune,
      endanger(next) {
        const settled = next === 0 || next === 1;
        if (!parts[1] || next === danger || (!settled && Math.abs(next - danger) < DANGER_STEP)) return;
        const slowness = next > danger ? TO_BATTLE : FROM_BATTLE;
        danger = next;
        parts[0].level.gain.setTargetAtTime(1 - next, c.currentTime, slowness);
        parts[1].level.gain.setTargetAtTime(next, c.currentTime, slowness);
      },
      stop() {
        target.clearInterval(timer);
        bus.gain.setValueAtTime(bus.gain.value, c.currentTime);
        bus.gain.linearRampToValueAtTime(0, c.currentTime + 0.15);
        target.setTimeout(() => {
          bus.disconnect();
          softened?.end();
        }, 300);
      },
    };
  }

  /** Make what is playing match what the game wants and the settings allow. */
  function syncMusic() {
    if (!ctx) return;
    const tune = settings.music ? wanted : null;
    if (playing && tune && playing.tune.track === tune.track && playing.tune.battle === tune.battle) {
      playing.endanger(tune.danger ?? 0);
      return;
    }
    if (!playing && !tune) return;
    playing?.stop();
    playing = tune ? startTune(tune) : null;
  }

  return {
    play(cue: Cue) {
      if (!ctx || !settings.effects) return;
      const sfx = effect(cue);
      const now = ctx.currentTime;
      for (const t of sfx.tones ?? []) tone(effectsBus, t, now);
      for (const n of sfx.noises ?? []) noise(effectsBus, n, now);
    },
    music(music) {
      wanted = typeof music === "string" ? { track: music } : music;
      syncMusic();
    },
    set(next) {
      settings = next;
      applySettings();
      syncMusic();
    },
  };
}
