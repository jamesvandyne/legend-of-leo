import { BoxGeometry, ConeGeometry, CylinderGeometry, Group, SphereGeometry } from "three";
import { bake } from "../bake";
import { material, part } from "../make";
import { RED_EYE, redEyes } from "./parts";
import type { FoeLook } from "./types";

const LEG = new BoxGeometry(0.1, 0.18, 0.12);
const SPINES = 16;

/** A small, grumpy cactus with a flower on its head. */
export function drawCactling(): FoeLook {
  const group = new Group();
  const green = material("#4a8a3e");
  const dark = material("#2f6b2a", { roughness: 0.8 });
  const black = material("#1a1a1a");
  const pale = material("#f4f1e6");
  const legs = [-1, 1].map((side) => part(group, LEG, dark, side * 0.1, 0.09, 0));
  const body = new Group();
  part(body, new CylinderGeometry(0.2, 0.22, 0.6, 10), green, 0, 0.48, 0);
  part(body, new SphereGeometry(0.2, 12, 8), green, 0, 0.78, 0);
  for (const side of [-1, 1]) {
    part(body, new CylinderGeometry(0.07, 0.07, 0.2, 8), green, side * 0.27, 0.5, 0).rotation.z = Math.PI / 2;
    part(body, new CylinderGeometry(0.07, 0.07, 0.22, 8), green, side * 0.35, 0.62, 0);
    part(body, new SphereGeometry(0.07, 8, 6), green, side * 0.35, 0.73, 0);
    part(body, RED_EYE.clone(), redEyes, side * 0.08, 0.66, 0.2);
    part(body, new BoxGeometry(0.1, 0.025, 0.02), black, side * 0.08, 0.73, 0.2).rotation.z = side * 0.4;
  }
  part(body, new BoxGeometry(0.14, 0.03, 0.02), black, 0, 0.55, 0.21);
  part(body, new SphereGeometry(0.07, 8, 6), material("#ff5e8a"), 0, 0.98, 0);
  for (let i = 0; i < SPINES; i++) {
    const a = i * 2.4;
    const spine = part(body, new ConeGeometry(0.012, 0.07, 4), pale, Math.sin(a) * 0.21, 0.25 + (i % 5) * 0.12, Math.cos(a) * 0.21);
    spine.rotation.set(Math.cos(a) * 1.5, 0, -Math.sin(a) * 1.5);
  }
  group.add(bake(body));
  return {
    group,
    skins: [green, dark],
    pose({ age }) {
      const step = Math.sin(age * 12) * 0.35;
      legs[0].rotation.x = step;
      legs[1].rotation.x = -step;
      group.rotation.z = Math.sin(age * 8) * 0.08;
    },
  };
}
