// A gold arrow at the edge of the picture, pointing to the nearest monster
// when none is in sight.

import { Vector3 } from "three";
import { nearestFoe, type Foe } from "../rules";
import { FOES } from "../rules/foes/kinds";
import type { Frame } from "./types";

const HALF = 22;
const SVG =
  '<svg viewBox="0 0 40 40"><path d="M34 20 10 8 16 20 10 32Z" fill="#f4c542" stroke="#000" stroke-width="2.5" stroke-linejoin="round"/></svg>';

/** Where the arrow goes in a picture of this size, and which way it turns
 *  (clockwise from pointing right), to point `east` and `south`. */
export function arrowAt(east: number, south: number, width: number, height: number): { x: number; y: number; turn: number } {
  const turn = Math.atan2(south, east);
  return { x: width / 2 + Math.cos(turn) * width * 0.42, y: height / 2 + Math.sin(turn) * height * 0.33, turn };
}

export function createArrow(stage: HTMLElement): { draw(frame: Frame): void } {
  const el = document.createElement("div");
  el.className = "arrow3d";
  el.innerHTML = SVG;
  el.hidden = true;
  stage.append(el);
  const spot = new Vector3();
  /** Whether the side of a monster nearer to Leo is in the picture. */
  const inSight = ({ camera, height, state: { leo } }: Frame, foe: Foe) => {
    const wide = FOES[foe.kind].radius * 1.5;
    const away = Math.hypot(leo.x - foe.x, leo.z - foe.z) || 1;
    const x = foe.x + ((leo.x - foe.x) / away) * wide;
    const z = foe.z + ((leo.z - foe.z) / away) * wide;
    spot.set(x, height(x, z) + 0.5, z).applyMatrix4(camera.matrixWorldInverse);
    if (spot.z > 0) return false; // behind the camera
    spot.applyMatrix4(camera.projectionMatrix);
    return Math.abs(spot.x) < 0.95 && Math.abs(spot.y) < 0.92;
  };
  return {
    draw(frame) {
      const { leo, here, lost } = frame.state;
      const nearest = nearestFoe(frame.state, leo);
      el.hidden = !nearest || lost || here.foes.some((f) => inSight(frame, f));
      if (el.hidden || !nearest) return;
      const { x, y, turn } = arrowAt(nearest.foe.x - leo.x, nearest.foe.z - leo.z, stage.clientWidth, stage.clientHeight);
      el.style.transform = `translate(${x - HALF}px,${y - HALF}px) rotate(${turn}rad)`;
    },
  };
}
