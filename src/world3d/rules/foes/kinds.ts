// Every kind of monster. A new one goes in `FoeKind`, here, and in
// view/foes/index.ts.

import { chaser } from "./chaser";
import { cobra } from "./cobra";
import { dokka } from "./dokka";
import { slime } from "./slime";
import { slimeKing } from "./slimeKing";
import type { FoeKind, FoeRules } from "./types";

export const FOES: Readonly<Record<FoeKind, FoeRules>> = {
  slime,
  // A walking stump.
  thornling: chaser(3, 1.9),
  dokka,
  slimeKing,
  scorpion: chaser(2, 2.4),
  // A small, grumpy cactus.
  cactling: chaser(3, 1.4),
  sandSlime: slime,
  cobra,
};
