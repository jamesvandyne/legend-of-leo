// What the arcade's games add to what is saved for fun.

import type { Fun3d } from "./progress";

export const addPaddleWin = (fun: Fun3d): Fun3d => ({ ...fun, paddleWins: fun.paddleWins + 1 });
export const addHockeyWin = (fun: Fun3d): Fun3d => ({ ...fun, hockeyWins: fun.hockeyWins + 1 });

/** One more of a claw machine prize. */
export const addPrize = (fun: Fun3d, kind: string): Fun3d => ({
  ...fun,
  prizes: { ...fun.prizes, [kind]: (fun.prizes[kind] ?? 0) + 1 },
});
