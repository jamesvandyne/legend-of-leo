import { ConeGeometry, CylinderGeometry, Group, SphereGeometry } from "three";
import { bake } from "../bake";
import { material, part } from "../make";
import { RED_EYE, redEyes } from "./parts";
import type { FoeLook } from "./types";

const SIZE = 1.3;

export function drawScorpion(): FoeLook {
  const group = new Group();
  const shell = material("#9a3f1c", { roughness: 0.45 });
  const dark = material("#5a2410", { roughness: 0.5 });
  const all = new Group();
  all.scale.setScalar(SIZE);
  group.add(all);

  const body = new Group();
  part(body, new SphereGeometry(1, 14, 10), shell, 0, 0.2, 0).scale.set(0.22, 0.12, 0.3);
  part(body, new SphereGeometry(0.13, 12, 8), shell, 0, 0.22, 0.27).scale.set(1, 0.8, 0.9);
  for (const side of [-1, 1]) {
    part(body, RED_EYE.clone(), redEyes, side * 0.06, 0.3, 0.36);
    const arm = new Group();
    arm.position.set(side * 0.14, 0.2, 0.3);
    arm.rotation.y = side * 0.5;
    body.add(arm);
    part(arm, new CylinderGeometry(0.03, 0.035, 0.25, 6), dark, 0, 0, 0.12).rotation.x = Math.PI / 2;
    part(arm, new SphereGeometry(0.08, 10, 8), shell, 0, 0, 0.27).scale.set(0.8, 0.6, 1.2);
    part(arm, new ConeGeometry(0.03, 0.12, 6), dark, side * 0.04, 0, 0.36).rotation.x = Math.PI / 2;
  }
  all.add(bake(body));

  const legs = [-1, 1].map((side) => {
    const three = new Group();
    for (let i = 0; i < 3; i++)
      part(three, new CylinderGeometry(0.018, 0.014, 0.28, 5), dark, side * 0.25, 0.1, -0.12 + i * 0.13).rotation.z = side * 1.1;
    all.add(bake(three));
    return three;
  });

  // It curls up and over its back.
  const tail = new Group();
  let up = 0;
  let back = 0;
  for (let i = 0; i < 5; i++) {
    up += Math.sin(i * 0.55) * 0.12 + 0.02;
    back -= Math.cos(i * 0.55) * 0.09;
    part(tail, new SphereGeometry(0.07 - i * 0.006, 10, 8), shell, 0, up, back);
  }
  part(tail, new ConeGeometry(0.04, 0.14, 6), dark, 0, up + 0.02, back + 0.1).rotation.x = Math.PI * 0.75;
  bake(tail).position.set(0, 0.22, -0.28);
  all.add(tail);

  return {
    group,
    skins: [shell, dark],
    pose({ age }) {
      const step = Math.sin(age * 16) * 0.35;
      legs[0].rotation.x = step;
      legs[1].rotation.x = -step;
      tail.rotation.x = Math.sin(age * 5) * 0.18;
    },
  };
}
