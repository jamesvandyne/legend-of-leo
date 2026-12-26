// The King Cobra, the desert's boss. He rises out of the sand, keeps a few
// squares from Leo as he sways, rears back and bites. Only a bite does harm,
// not his body, and a right answer blocks it (see bite.ts). His moods are
// "enter", "walk" (swaying), "rear", "bite", "back" (drawing away) and
// "dizzy".

import { biteLeo } from "../bite";
import { fits } from "../map";
import { isClear, wayTo } from "../route";
import { facing, towards } from "./moves";
import type { FoeRules, Foe, Moment, Turn } from "./types";

const HITS = 18;
const RISE_SPEED = 1.8;
const DEPTH = 3;
/** Handfuls of sand he throws up in a second as he comes. */
const DIGS = 25;
const DIG_WIDTH = 2.5;
/** He likes to be a little nearer or further from Leo than this. */
const FURTHEST = 3.6;
const NEAREST = 2.4;
const BITE_FROM = 6;
const WIDTH = 0.45;
const BITE_SPEED = 4.5;
/** His head comes down this far in front of him, and catches anyone within
 *  `BITE_REACH` of there. */
const HEAD_AHEAD = 2.1;
const BITE_REACH = 1.1;

export const cobra: FoeRules = {
  hits: HITS,
  // Thinner than he looks, so cacti don't hem him in.
  radius: WIDTH,
  touch: 0,
  clear: 0,
  tall: 3.2,
  swordReach: 2.6,
  knock: 0.12,
  boss: true,
  start: () => ({ mood: "enter", left: 1.8, height: -DEPTH }),
  play(old, moment) {
    const turn = act({ ...old, left: old.left - moment.seconds }, moment);
    const { mood } = turn.foe;
    return mood === "bite" ? turn : { ...turn, foe: facing(turn.foe, moment.toLeo, moment.seconds, mood === "rear" ? 8 : 3) };
  },
};

function act(foe: Foe, moment: Moment): Turn {
  const { world, away, toLeo, seconds, emit, rng } = moment;
  const { leo } = world;
  const did = (what: "digs" | "hisses" | "strikes", x = foe.x, z = foe.z) => emit({ type: "foeDid", kind: "cobra", did: what, at: { x, z } });
  const done = foe.left <= 0;
  switch (foe.mood) {
    case "enter": {
      const height = Math.min(0, foe.height + seconds * RISE_SPEED);
      if (rng() < seconds * DIGS) did("digs", foe.x + (rng() - 0.5) * DIG_WIDTH, foe.z + (rng() - 0.5) * DIG_WIDTH);
      return { foe: done && height === 0 ? { ...foe, height, mood: "walk", left: 2 } : { ...foe, height } };
    }
    case "rear":
      if (!done) return { foe };
      did("strikes");
      return { foe: { ...foe, mood: "bite", left: 0.32, heading: toLeo, attacks: foe.attacks + 1 } };
    case "bite": {
      const head = { x: foe.x + Math.sin(foe.face) * HEAD_AHEAD, z: foe.z + Math.cos(foe.face) * HEAD_AHEAD };
      const caught = !leo.busy && leo.safe <= 0 && Math.hypot(leo.x - head.x, leo.z - head.z) < BITE_REACH;
      if (caught) return { foe, world: biteLeo(world, foe, emit, rng) };
      return { foe: done ? { ...foe, mood: "back", left: 0.9 } : foe, go: towards(foe.heading, BITE_SPEED) };
    }
    case "back":
      return { foe: done ? { ...foe, mood: "walk", left: 1.6 + rng() * 1.2 } : foe, go: towards(foe.heading, -1.4) };
    case "dizzy":
      return { foe: done ? { ...foe, mood: "walk", left: 1.2 } : foe };
    default: {
      if (done && away < BITE_FROM) {
        did("hisses");
        // He is quicker below half health.
        return { foe: { ...foe, mood: "rear", left: foe.hits < HITS / 2 ? 0.6 : 0.85 } };
      }
      const { map } = world.place;
      const free = (x: number, z: number) => fits(map, x, z, WIDTH);
      // Near enough to bite, unless something is in the way: then round it.
      if (away > FURTHEST || (away > NEAREST && !isClear(free, foe, leo))) {
        const { spot } = wayTo(map, free, foe, leo);
        return { foe, go: towards(Math.atan2(spot.x - foe.x, spot.z - foe.z), 1.3) };
      }
      return { foe, go: away < NEAREST ? towards(toLeo, -0.9) : undefined };
    }
  }
}
