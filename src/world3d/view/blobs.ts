// Blobs of slime in the air, and the puddles they leave.

import { CircleGeometry, Group, Mesh, MeshStandardMaterial, SphereGeometry } from "three";
import type { Blob } from "../rules/blobs";
import { keeper } from "./keep";
import { color, material } from "./make";
import type { Layer } from "./types";

const PUDDLE_SECONDS = 3;
/** Six blobs at most every couple of seconds, so none is cut short. */
const PUDDLES = 12;

export function drawBlobs(): Layer {
  const group = new Group();
  const shape = new SphereGeometry(0.18, 14, 10);
  const slime = material("#6fd84a", { roughness: 0.15, transparent: true, opacity: 0.9, emissive: color("#1d4a10") });
  const keep = keeper(
    group,
    (_: Blob) => "slime",
    () => {
      const mesh = new Mesh(shape, slime);
      mesh.castShadow = true;
      return { group: mesh };
    },
  );
  const flat = new CircleGeometry(0.45, 18);
  flat.rotateX(-Math.PI / 2);
  const puddles = Array.from({ length: PUDDLES }, () => {
    const look = new MeshStandardMaterial({ color: color("#5cc23a"), transparent: true, roughness: 0.1, depthWrite: false });
    const mesh = new Mesh(flat, look);
    mesh.visible = false;
    group.add(mesh);
    return { mesh, look, age: PUDDLE_SECONDS };
  });
  let next = 0;
  let place = "";
  return {
    group,
    draw({ state, events, seconds, time, height }) {
      if (place !== state.place.id) for (const p of puddles) p.age = PUDDLE_SECONDS;
      place = state.place.id;
      const wobble = Math.sin(time * 20) * 0.1;
      keep(state.here.blobs, ({ group: mesh }, blob) => {
        mesh.position.set(blob.x, height(blob.x, blob.z) + blob.height, blob.z);
        mesh.scale.set(1 + wobble, 1 - wobble, 1);
      });
      for (const event of events) {
        if (event.type !== "splat") continue;
        const { x, z } = event.at;
        puddles[next].age = 0;
        // Clear of the bumps in the ground under it.
        puddles[next].mesh.position.set(x, Math.max(height(x, z), height(x - 0.4, z), height(x + 0.4, z), height(x, z + 0.4)) + 0.03, z);
        next = (next + 1) % PUDDLES;
      }
      for (const p of puddles) {
        p.age += seconds;
        p.mesh.visible = p.age < PUDDLE_SECONDS;
        p.look.opacity = 0.75 * Math.max(0, 1 - p.age / PUDDLE_SECONDS);
      }
    },
  };
}
