// The camels, each with a red blanket on its hump.

import { ConeGeometry, CylinderGeometry, Group, SphereGeometry, TorusGeometry, type BufferGeometry } from "three";
import type { Camel } from "../rules/camels";
import { bakeJoints } from "./bake";
import { keeper } from "./keep";
import { material, part } from "./make";
import type { Frame } from "./types";

const finish = material("#ffffff", { roughness: 0.92, vertexColors: true });

export function drawCamels(): { group: Group; animate(frame: Frame): void } {
  const group = new Group();
  const keep = keeper(group, (camel: Camel) => camel.fur, makeCamel);
  return {
    group,
    animate({ state, height, time, calm, seconds }) {
      const now = calm ? 0 : time;
      keep(state.here.camels, ({ group, head, legs, tail }, camel) => {
        const { x, z, face, walking, stride } = camel;
        const ridden = state.leo.mount === camel.id;
        group.position.set(x, height(x, z) + Math.abs(Math.sin(stride)) * (ridden ? 0.04 : 0.03), z);
        group.rotation.y = face;
        const reach = ridden ? 0.45 : 0.35;
        legs.forEach((leg, i) => {
          if (walking) leg.rotation.x = Math.sin(stride + (i === 0 || i === 3 ? 0 : Math.PI)) * reach;
          else leg.rotation.x *= Math.pow(0.0001, seconds);
        });
        // It nods as it walks, and looks about when it stands.
        head.rotation.x = walking || ridden ? Math.sin(stride * 2) * 0.06 : Math.sin(now * 1.5) * 0.08 + 0.15;
        tail.rotation.z = ridden ? 0 : Math.sin(now * 2 + camel.id) * 0.3;
      });
    },
  };
}

function makeCamel(css: string) {
  const group = new Group();
  const fur = material(css);
  const dark = material("#6b4a2e");
  const black = material("#1a1a1a");
  const joint = (parent: Group, x: number, y: number, z: number) => {
    const made = new Group();
    made.position.set(x, y, z);
    parent.add(made);
    return made;
  };
  const ball = (parent: Group, skin: typeof fur, x: number, y: number, z: number, size: readonly [number, number, number], shape: BufferGeometry = new SphereGeometry(1, 14, 10)) =>
    part(parent, shape, skin, x, y, z).scale.set(...size);

  ball(group, fur, 0, 1.15, 0, [0.42, 0.36, 0.75], new SphereGeometry(1, 16, 12));
  ball(group, fur, 0, 1.45, -0.05, [0.3, 0.32, 0.36]);
  ball(group, material("#c0392b"), 0, 1.36, -0.05, [0.44, 0.2, 0.42], new SphereGeometry(1, 16, 10));
  const trim = part(group, new TorusGeometry(0.43, 0.025, 6, 24), material("#f4c542"), 0, 1.3, -0.05);
  trim.rotation.x = Math.PI / 2;
  trim.scale.set(1, 0.95, 1);

  const neck = joint(group, 0, 1.25, 0.62);
  part(neck, new CylinderGeometry(0.11, 0.15, 0.8, 10), fur, 0, 0.3, 0.15).rotation.x = 0.55;
  const head = joint(neck, 0, 0.68, 0.38);
  ball(head, fur, 0, 0, 0.1, [0.13, 0.13, 0.26], new SphereGeometry(1, 12, 10));
  ball(head, material("#a8834f"), 0, -0.03, 0.3, [0.11, 0.1, 0.1], new SphereGeometry(1, 10, 8));
  for (const side of [-1, 1]) {
    part(head, new SphereGeometry(0.025, 6, 6), black, side * 0.1, 0.05, 0.16);
    part(head, new ConeGeometry(0.035, 0.09, 5), fur, side * 0.08, 0.13, -0.04).rotation.z = -side * 0.5;
  }

  const legs = [
    [-0.22, 0.45],
    [0.22, 0.45],
    [-0.22, -0.45],
    [0.22, -0.45],
  ].map(([x, z]) => {
    const leg = joint(group, x, 1, z);
    part(leg, new CylinderGeometry(0.06, 0.05, 1, 8), fur, 0, -0.5, 0);
    part(leg, new SphereGeometry(0.08, 8, 6), dark, 0, -0.98, 0).scale.y = 0.5;
    return leg;
  });
  const tail = joint(group, 0, 1.1, -0.78);
  tail.rotation.x = -0.4;
  part(tail, new CylinderGeometry(0.02, 0.03, 0.45, 6), fur, 0, 0, 0);
  bakeJoints(group, finish);
  return { group, head, legs, tail };
}
