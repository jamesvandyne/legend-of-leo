// The Slime King, the forest's boss. He drops from the sky, walks after Leo
// and spits slime. Every third attack is a big jump instead, and below half
// health he spits twice in a row. His moods are "enter", "walk", "wind"
// (about to spit), "spit", "again" (the second spit) and "hop".

import { spit } from "../blobs";
import { hurtLeo } from "../hearts";
import { facing, towards } from "./moves";
import type { Foe, FoeRules, Moment, Turn } from "./types";

const HITS = 16;
const WALK_SPEED = 1.1;
const FALL_SPEED = 9;
const JUMP_RISE = 7;
const JUMP_GRAVITY = 16;
const JUMP_SPEED = 3;
/** He comes down beside Leo, never on him. */
const JUMP_STOP = 1.4;
/** Anyone this near where he lands is hurt, unless they are in the air. */
export const LANDING_REACH = 2.2;
const OFF_GROUND = 0.1;
const LANDING_KNOCK = 12;

export const slimeKing: FoeRules = {
  hits: HITS,
  radius: 0.6,
  touch: 1.15,
  clear: 1.4,
  tall: 2.4,
  swordReach: 2.6,
  knock: 0.12,
  boss: true,
  start: () => ({ mood: "enter", left: 1.2, height: 7 }),
  play(old, moment) {
    const { toLeo, seconds } = moment;
    const turn = act({ ...old, left: old.left - seconds }, moment);
    return { ...turn, foe: facing(turn.foe, toLeo, seconds, 4) };
  },
};

function act(foe: Foe, moment: Moment): Turn {
  const { world, away, toLeo, seconds, emit, rng } = moment;
  const did = (what: "jumps" | "lands") => emit({ type: "foeDid", kind: "slimeKing", did: what, at: { x: foe.x, z: foe.z } });
  const done = foe.left <= 0;
  switch (foe.mood) {
    case "enter": {
      const height = Math.max(0, foe.height - seconds * FALL_SPEED);
      if (height === 0 && foe.height > 0) did("lands");
      return { foe: done ? { ...foe, height, mood: "walk", left: 2 } : { ...foe, height } };
    }
    case "wind":
      return done ? { foe: { ...foe, mood: "spit", left: 0.5 }, world: spit(world, foe, emit) } : { foe };
    case "spit":
      if (done && foe.hits < HITS / 2) return { foe: { ...foe, mood: "again", left: 0.5 }, world: spit(world, foe, emit) };
      return { foe: done ? { ...foe, mood: "walk", left: 1.6 + rng() } : foe };
    case "again":
      return { foe: done ? { ...foe, mood: "walk", left: 1.6 + rng() } : foe };
    case "hop": {
      const rise = foe.rise - JUMP_GRAVITY * seconds;
      const height = foe.height + rise * seconds;
      if (height > 0 || rise > 0)
        return { foe: { ...foe, rise, height: Math.max(0, height) }, go: away > JUMP_STOP ? towards(foe.heading, JUMP_SPEED) : undefined };
      did("lands");
      const landed: Foe = { ...foe, rise: 0, height: 0, mood: "walk", left: 1.8 };
      const caught = away < LANDING_REACH && world.leo.height <= OFF_GROUND && !world.leo.busy;
      return { foe: landed, world: caught ? hurtLeo(world, 1, foe, emit, LANDING_KNOCK) : undefined };
    }
    default: {
      const go = towards(toLeo, WALK_SPEED);
      if (!done) return { foe, go };
      const attacks = foe.attacks + 1;
      if (attacks % 3 !== 0) return { foe: { ...foe, attacks, mood: "wind", left: 0.6 }, go };
      did("jumps");
      return { foe: { ...foe, attacks, mood: "hop", left: 0, rise: JUMP_RISE, heading: toLeo }, go };
    }
  }
}
