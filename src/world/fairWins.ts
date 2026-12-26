// What a round at the Toy Shop adds to what is saved for fun.

import type { FairResult } from "../world3d/rules/fair";
import type { Fun3d } from "./progress";

export const addFairRound = (fun: Fun3d, result: FairResult): Fun3d => ({
  ...fun,
  tickets: fun.tickets + result.tickets,
  whackBest: result.game === "whack" ? Math.max(fun.whackBest, result.score) : fun.whackBest,
});
