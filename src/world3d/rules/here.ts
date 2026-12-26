// What a place holds besides its map, such as monsters. It is put away when
// Leo leaves and taken out when he comes back.

import type { Loose, Thrown } from "./carry";
import type { Blob } from "./blobs";
import type { Camel } from "./camels";
import type { Weed } from "./weeds";
import type { Drop } from "./drops";
import type { Foe, FoeKind } from "./foes/types";

export interface Here {
  readonly foes: readonly Foe[];
  /** "empty" is before monsters come, for `wait` more seconds. "boss" is
   *  his fight, and he comes after `wait` too. */
  readonly stage: "empty" | "foes" | "boss";
  readonly wait: number;
  /** Kinds that have been announced. */
  readonly met: readonly FoeKind[];
  /** Slime in the air. */
  readonly blobs: readonly Blob[];
  readonly drops: readonly Drop[];
  /** Lying about for Leo to pick up, and in the air. */
  readonly loose: readonly Loose[];
  readonly thrown: readonly Thrown[];
  readonly camels: readonly Camel[];
  readonly weeds: readonly Weed[];
  /** Leo has just come here, or starts again, and needs some room. */
  readonly fresh: boolean;
}

export const NOTHING_HERE: Here = { foes: [], stage: "empty", wait: 0, met: [], blobs: [], drops: [], loose: [], thrown: [], camels: [], weeds: [], fresh: true };

/** Seconds until new monsters come, and until a boss does. */
export const REFILL_SECONDS = 7;
export const BOSS_SECONDS = 1;

/** A place while Leo is away or trying again: what was in the air is gone,
 *  and a boss starts his fight over. */
export const settled = (here: Here): Here => ({
  ...here,
  ...(here.stage === "boss" ? { foes: [], wait: BOSS_SECONDS } : {}),
  thrown: [],
  blobs: [],
  fresh: true,
});
