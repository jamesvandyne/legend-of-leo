// Tumbleweeds roll past in the wind and bounce off Leo. They do no harm.

import type { Rng } from "../../rng";
import type { Spot, Step } from "./types";

export interface Weed extends Spot {
  /** Squares a second to the east, and a little to the north or south. */
  readonly speed: number;
  readonly drift: number;
  readonly size: number;
  /** Seconds since it came. */
  readonly age: number;
  /** Bumped into Leo, and not past him yet. */
  readonly bumped: boolean;
}

/** How far past the edges of the map they come from and go to. */
const PAST_EDGE = 6;
/** They keep this far from the north and south edges. */
const EDGE = 4;
const REACH = 0.6;
/** This far past him, one can bump into him again. */
const CLEAR = 2;

const speedOf = (rng: Rng) => 1.6 + rng() * 1.6;

export const stepWeeds: Step = (world, _input, seconds, emit, rng) => {
  const { place, leo, here } = world;
  if (!place.weeds) return world;
  const { width, depth } = place.map;
  const lane = () => EDGE + rng() * (depth - 2 * EDGE);
  if (!here.weeds.length) {
    const weeds = Array.from({ length: place.weeds }, (): Weed => ({
      x: rng() * width,
      z: lane(),
      speed: speedOf(rng),
      drift: (rng() - 0.5) * 0.4,
      size: 0.8 + rng() * 0.5,
      age: rng() * 6,
      bumped: false,
    }));
    return { ...world, here: { ...here, weeds } };
  }
  const weeds = here.weeds.map((old): Weed => {
    const weed = world.player.calm ? old : { ...old, age: old.age + seconds, x: old.x + old.speed * seconds, z: old.z + (old.drift + Math.sin(old.age * 0.7) * 0.15) * seconds };
    if (weed.x > width + PAST_EDGE) return { ...weed, x: -PAST_EDGE, z: lane(), speed: speedOf(rng), bumped: false };
    const away = Math.hypot(weed.x - leo.x, weed.z - leo.z);
    if (weed.bumped) return away > CLEAR ? { ...weed, bumped: false } : weed;
    if (away >= REACH) return weed;
    emit({ type: "weedBumped", at: { x: weed.x, z: weed.z } });
    return { ...weed, bumped: true };
  });
  return { ...world, here: { ...here, weeds } };
};
