// What the arcade's games add to what is saved for fun.

import type { Fun3d } from "./progress";

export const addPaddleWin = (fun: Fun3d): Fun3d => ({ ...fun, paddleWins: fun.paddleWins + 1 });
