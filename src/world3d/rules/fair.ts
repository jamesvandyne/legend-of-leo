// The Toy Shop's games, Whack-a-Slime and Knock Down the Cans: how a round
// starts and ends, and the tickets it wins. Leo plays them in the room, where
// he stands. Leaving the shop ends a round, and it wins nothing.

import { aimOf, canTickets, canToss, cansAreDone, cansDown, newCans, stepCans, THROW_FROM, tumble, type Cans } from "./cans";
import type { Emit, Spot, Step, World3dState } from "./types";
import { newWhack, sinkSlimes, stepWhack, WHACK_START, whackTickets, type Whack } from "./whack";

export type FairGame = "whack" | "cans";

export type FairResult = { readonly tickets: number } & (
  | { readonly game: "whack"; readonly score: number }
  /** How many of the six cans are down. */
  | { readonly game: "cans"; readonly down: number }
);

export interface Fair {
  readonly round: Whack | Cans;
  /** Once the round is over: how it went, and seconds since. */
  readonly over: { readonly result: FairResult; readonly since: number } | null;
}

/** How long the result shows, before the cans are piled up again. */
const RESULT_SECONDS = 5;
/** A button he was still pressing doesn't start the next round at once. */
const REST_SECONDS = 1;
/** Sophie watches from here, out of the way of both games. */
export const WATCH_FROM: Spot = { x: 7.5, z: 6.5 };

export const isPlaying = ({ fair }: World3dState): boolean => fair !== null && fair.over === null;
/** Whether Leo can't use anything else for now. */
export const holdsStations = ({ fair }: World3dState): boolean => fair !== null && (!fair.over || fair.over.since < REST_SECONDS);

export function startFair(world: World3dState, game: FairGame, emit: Emit): World3dState {
  emit({ type: "fairStarted", game });
  const at = game === "whack" ? WHACK_START : THROW_FROM;
  return {
    ...world,
    fair: { round: game === "whack" ? newWhack() : newCans(), over: null },
    leo: {
      ...world.leo,
      ...at,
      height: 0,
      rise: 0,
      walking: false,
      push: { x: 0, z: 0 },
      swing: null,
      shield: false,
      // The arrow says where he throws, so he stays where he is.
      busy: game === "cans" ? "throwing" : null,
    },
  };
}

/** Stop a round with nothing won, as when the player leaves the 3D world. */
export function leaveFair(world: World3dState): World3dState {
  if (!world.fair) return world;
  return { ...world, fair: null, leo: letGo(world.leo) };
}

const letGo = (leo: World3dState["leo"]) => (leo.busy === "throwing" ? { ...leo, busy: null } : leo);

/** Before the stations, so the press that starts a round doesn't throw too. */
export const stepFair: Step = (world, input, seconds, emit, rng) => {
  const { fair, leo } = world;
  if (!fair) return world;
  const { round, over } = fair;
  if (over) {
    const since = over.since + seconds;
    if (since >= RESULT_SECONDS) return { ...world, fair: null };
    const settled = round.game === "whack" ? sinkSlimes(round, seconds) : { ...round, ...tumble(round.cans, round.tosses, seconds, emit, rng) };
    return { ...world, fair: { round: settled, over: { ...over, since } } };
  }

  if (round.game === "whack") {
    const next = stepWhack(round, leo, seconds, emit, rng);
    if (next.left > 0) return { ...world, fair: { round: next, over } };
    return finish(world, next, { game: "whack", score: next.score, tickets: whackTickets(next.score) }, emit);
  }
  const next = stepCans(round, input.grab || input.swing, seconds, emit, rng);
  if (!cansAreDone(next)) return { ...world, fair: { round: next, over }, leo: canToss(next) ? { ...leo, face: aimOf(next) } : leo };
  const down = cansDown(next);
  return finish({ ...world, leo: letGo(leo) }, next, { game: "cans", down, tickets: canTickets(down) }, emit);
};

function finish(world: World3dState, round: Fair["round"], result: FairResult, emit: Emit): World3dState {
  emit({ type: "fairOver", result });
  return { ...world, fair: { round, over: { result, since: 0 } } };
}
