// How Leo holds himself while something has hold of him, such as a ride.
// leo.ts does the rest: standing, walking, jumping, swimming.

import type { World3dState } from "../rules";
import { leoSeat, SITS_DOWN } from "../rules/rides";
import { SWING_SECONDS } from "../rules/sword";

const HUMP_HEIGHT = 1.42;

/** Angles are in radians, his left side first. A leg or an arm hangs
 *  straight down at 0, and minus is forwards. */
export interface Pose {
  readonly hips: readonly [number, number];
  readonly knees: number;
  /** How far apart his legs are, such as over a camel's back. */
  readonly astride?: number;
  readonly shoulders: readonly [number, number];
  readonly elbows: number;
  /** How far his arms are out to his sides. */
  readonly armsOut?: number;
  /** How high he sits on something the rules keep at the ground. */
  readonly up?: number;
  /** How far he is tipped forwards. */
  readonly lean?: number;
}

const DOWN_THE_CHUTE: Pose = { hips: [-1.15, -1.15], knees: 0, shoulders: [-2.8, -2.8], elbows: 0, armsOut: 0.15 };
const ON_A_SWING: Pose = { hips: [-1.4, -1.4], knees: 0.9, shoulders: [-0.6, -0.6], elbows: -1.7, armsOut: 0.1 };
const HOLDING_ON: Pose = { hips: [-1.4, -1.4], knees: 0.25, shoulders: [-0.5, -0.5], elbows: -0.6, armsOut: 0.15 };

/** The pose for now, or null if he moves as usual. Another part of the game
 *  that takes hold of him adds a line here. */
export function poseOf({ ride, leo, here }: World3dState): Pose | null {
  if (leo.mount !== null) return onCamel(leo.swing, here.camels.find((c) => c.id === leo.mount)?.stride ?? 0);
  if (!ride) return null;
  if (ride.kind === "slide") return ride.time < SITS_DOWN ? climbing(ride.time) : DOWN_THE_CHUTE;
  return { ...(ride.kind === "swing" ? ON_A_SWING : HOLDING_ON), lean: leoSeat(ride.kind, ride.time).lean };
}

function climbing(time: number): Pose {
  const step = Math.sin(time * 10);
  return { hips: [step * 0.6 - 0.3, -step * 0.6 - 0.3], knees: 0.5, shoulders: [-2.6 + step * 0.4, -2.6 - step * 0.4], elbows: 0 };
}

/** On its hump, rocking with its steps. His right arm goes with the sword. */
function onCamel(swing: World3dState["leo"]["swing"], stride: number): Pose {
  const right = swing && swing.time < SWING_SECONDS ? -1.2 : -0.7;
  const up = HUMP_HEIGHT + Math.abs(Math.sin(stride)) * 0.05;
  return { hips: [-1.3, -1.3], knees: 1.235, astride: 0.5, shoulders: [-0.7, right], elbows: -0.45, armsOut: 0.1, up };
}
