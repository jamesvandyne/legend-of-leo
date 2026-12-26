// What a place holds besides its map, such as monsters. It is put away when
// Leo leaves and taken out when he comes back.

import type { Drop } from "./drops";
import type { Foe } from "./foes/types";

export interface Here {
  readonly foes: readonly Foe[];
  /** "empty" is before monsters come, for `wait` more seconds. */
  readonly stage: "empty" | "foes";
  readonly wait: number;
  readonly drops: readonly Drop[];
  /** Leo has just come here, or starts again, and needs some room. */
  readonly fresh: boolean;
}

export const NOTHING_HERE: Here = { foes: [], stage: "empty", wait: 0, drops: [], fresh: true };
