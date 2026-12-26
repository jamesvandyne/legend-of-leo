// Rings that spread on the water round someone swimming.

import { Group, Mesh, MeshBasicMaterial, RingGeometry } from "three";
import { isSwimming } from "../rules";
import type { Layer } from "./types";

/** Just above the water. */
const LEVEL = -0.14;
const SECONDS = 1.2;
const MOST = 6;

export interface Ripples {
  readonly group: Group;
  add(x: number, z: number): void;
  animate(seconds: number): void;
  /** Take them all away. */
  clear(): void;
}

export function createRipples(): Ripples {
  const group = new Group();
  const ring = new RingGeometry(0.26, 0.33, 28);
  ring.rotateX(-Math.PI / 2);
  const rings = Array.from({ length: MOST }, () => {
    const paint = new MeshBasicMaterial({ color: "#e8f6ff", transparent: true, opacity: 0, depthWrite: false });
    const mesh = new Mesh(ring, paint);
    mesh.visible = false;
    mesh.renderOrder = 3;
    group.add(mesh);
    return { mesh, paint, age: SECONDS };
  });
  let next = 0;
  return {
    group,
    add(x, z) {
      const r = rings[next];
      next = (next + 1) % MOST;
      r.age = 0;
      r.mesh.position.set(x, LEVEL, z);
    },
    animate(seconds) {
      for (const r of rings) {
        r.age += seconds;
        r.mesh.visible = r.age < SECONDS;
        const size = 1 + r.age * 2.2;
        r.mesh.scale.set(size, 1, size);
        r.paint.opacity = Math.max(0, 0.7 * (1 - r.age / SECONDS));
      }
    },
    clear() {
      for (const r of rings) r.age = SECONDS;
    },
  };
}

/** The rings around Leo. */
export function drawRipples(): Layer {
  const ripples = createRipples();
  let wait = 0;
  let place = "";
  return {
    group: ripples.group,
    draw({ state, seconds, calm }) {
      const { leo } = state;
      if (place !== state.place.id) ripples.clear();
      place = state.place.id;
      wait -= seconds;
      if (!isSwimming(leo)) wait = 0;
      else if (wait <= 0 && (leo.walking || !calm)) {
        wait = leo.walking ? 0.22 : 0.7;
        ripples.add(leo.x, leo.z);
      }
      ripples.animate(seconds);
    },
  };
}
