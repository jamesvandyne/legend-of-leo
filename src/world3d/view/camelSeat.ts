// How Leo sits on a camel.

import type { Group } from "three";

/** How high its hump is. */
export const SEAT_HEIGHT = 1.42;

interface Limb {
  readonly top: Group;
  readonly bend: Group;
}

/** Put him on its back, over the ground at `ground`. `stride` is the camel's.
 *  His arms are left alone while his hands are busy. */
export function sitOnCamel(leo: Group, legs: readonly Limb[], arms: readonly Limb[], ground: number, stride: number, handsBusy: boolean): void {
  leo.position.y = ground + SEAT_HEIGHT + Math.abs(Math.sin(stride)) * 0.05;
  leo.rotation.x = 0;
  legs.forEach(({ top, bend }, i) => {
    top.rotation.set(-1.3, 0, i ? 0.5 : -0.5);
    bend.rotation.x = 1.235;
  });
  if (handsBusy) return;
  arms.forEach(({ top, bend }, i) => {
    top.rotation.set(-0.7, 0, i ? 0.1 : -0.1);
    bend.rotation.x = -0.45;
  });
}

/** His legs together again. */
export const standUp = (legs: readonly Limb[]): void => legs.forEach(({ top }) => (top.rotation.z = 0));
