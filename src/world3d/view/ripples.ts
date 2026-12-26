// Rings that spread on the water around Leo while he swims.

import { Group, Mesh, MeshBasicMaterial, RingGeometry } from "three";
import { isSwimming } from "../rules";
import type { Layer } from "./types";

const SECONDS = 1.2;
/** Enough for the quickest: one every 0.22 seconds. */
const MOST = 6;
const SURFACE = -0.11;

export function drawRipples(): Layer {
  const group = new Group();
  const shape = new RingGeometry(0.26, 0.33, 28);
  shape.rotateX(-Math.PI / 2);
  const rings = Array.from({ length: MOST }, () => {
    const look = new MeshBasicMaterial({ color: "#e8f6ff", transparent: true, depthWrite: false });
    const mesh = new Mesh(shape, look);
    mesh.renderOrder = 3;
    mesh.visible = false;
    group.add(mesh);
    return { mesh, look, age: SECONDS };
  });
  let wait = 0;
  let next = 0;
  let place = "";
  return {
    group,
    draw({ state, seconds, calm }) {
      const { leo } = state;
      if (place !== state.place.id) for (const ring of rings) ring.age = SECONDS;
      place = state.place.id;
      wait -= seconds;
      if (!isSwimming(leo)) wait = 0;
      else if (wait <= 0 && (leo.walking || !calm)) {
        wait = leo.walking ? 0.22 : 0.7;
        rings[next].age = 0;
        rings[next].mesh.position.set(leo.x, SURFACE, leo.z);
        next = (next + 1) % MOST;
      }
      for (const ring of rings) {
        ring.age += seconds;
        const left = 1 - ring.age / SECONDS;
        ring.mesh.visible = left > 0;
        const size = 1 + ring.age * 2.2;
        ring.mesh.scale.set(size, 1, size);
        ring.look.opacity = 0.7 * Math.max(0, left);
      }
    },
  };
}
