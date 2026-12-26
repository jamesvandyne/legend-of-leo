// The Slime King, drawn by the game's first player: a giant green slime with
// strong arms, cross brows, a wide mouth and a gold crown.

import {
  BoxGeometry,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  type Mesh,
  OctahedronGeometry,
  SphereGeometry,
  TorusGeometry,
} from "three";
import { color, material, part } from "../make";
import type { FoeLook } from "./types";

/** Half his width, height and depth, and how high his middle is. */
const BODY = [0.78, 0.9, 0.7] as const;
const MIDDLE = 1.2;

export function drawSlimeKing(): FoeLook {
  const group = new Group();
  group.scale.setScalar(1.25);
  const green = material("#3f8f2a", { roughness: 0.35, metalness: 0.05 });
  const dark = material("#2f6e1f", { roughness: 0.5 });
  const gold = material("#f2d43a", { metalness: 0.6, roughness: 0.3 });
  const grey = material("#55585e", { roughness: 0.5 });
  const brow = material("#3a3c42", { roughness: 0.6 });
  const white = material("#fbfbf5", { roughness: 0.4 });
  const line = material("#1d1f22", { roughness: 0.6 });

  const body = new Group();
  group.add(body);
  part(body, new SphereGeometry(1, 40, 32), green, 0, MIDDLE, 0).scale.set(...BODY);

  // His face lies on the front of his body.
  const face = new Group();
  face.position.y = MIDDLE;
  body.add(face);
  const surface = (x: number, y: number) => BODY[2] * Math.sqrt(Math.max(0, 1 - (x / BODY[0]) ** 2 - (y / BODY[1]) ** 2));
  const feature = (shape: Parameters<typeof part>[1], skin: typeof green, x: number, y: number, out: number): Mesh =>
    part(face, shape, skin, x, y, surface(x, y) + out);
  feature(new SphereGeometry(0.12, 18, 14), grey, -0.26, 0.18, -0.04).scale.set(1.15, 0.9, 0.5);
  feature(new SphereGeometry(0.08, 16, 12), grey, 0.28, 0.12, -0.03).scale.set(1.2, 0.85, 0.5);
  feature(new BoxGeometry(0.32, 0.07, 0.06), brow, -0.25, 0.38, -0.01).rotation.z = -0.45;
  feature(new BoxGeometry(0.26, 0.08, 0.06), brow, 0.27, 0.34, -0.01).rotation.z = 0.5;
  feature(new BoxGeometry(0.012, 0.09, 0.02), line, -0.02, 0, 0.005).rotation.z = 0.6;
  feature(new BoxGeometry(0.012, 0.07, 0.02), line, 0.02, -0.01, 0.005).rotation.z = -0.4;

  const mouth = new Group();
  mouth.position.set(-0.06, -0.42, surface(-0.06, -0.42) - 0.02);
  face.add(mouth);
  part(mouth, new SphereGeometry(0.17, 20, 12), material("#5a1a1a", { roughness: 0.8 }), 0, 0, 0).scale.set(1.15, 0.65, 0.35);
  part(mouth, new TorusGeometry(0.17, 0.012, 6, 28), line, 0, 0, 0.04).scale.set(1.15, 0.66, 1);
  part(mouth, new SphereGeometry(0.15, 18, 10), white, 0, -0.01, 0.02).scale.set(1.12, 0.52, 0.3);
  for (const x of [-0.05, 0.05]) part(mouth, new BoxGeometry(0.05, 0.05, 0.03), green, x, 0.07, 0.07);

  const crown = new Group();
  crown.position.set(0.05, MIDDLE + 0.72, -0.05);
  crown.rotation.z = -0.08;
  body.add(crown);
  const band = material("#f2d43a", { metalness: 0.6, roughness: 0.3, side: DoubleSide });
  part(crown, new CylinderGeometry(0.36, 0.4, 0.22, 24, 1, true), band, 0, 0.11, 0);
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5 + 0.3;
    part(crown, new ConeGeometry(0.12, 0.42, 4), gold, Math.sin(a) * 0.32, 0.42, Math.cos(a) * 0.32).rotation.y = a;
  }
  ["#e74c3c", "#3f8fd6", "#e74c3c"].forEach((jewel, i) => {
    const a = -0.6 + i * 0.6;
    const skin = material(jewel, { metalness: 0.3, roughness: 0.2, emissive: color("#330000") });
    part(crown, new OctahedronGeometry(0.045), skin, Math.sin(a) * 0.39, 0.11, Math.cos(a) * 0.39);
  });

  const arms = [-1, 1].map((side) => {
    const shoulder = new Group();
    shoulder.position.set(side * 0.68, MIDDLE + 0.1, 0);
    body.add(shoulder);
    part(shoulder, new CylinderGeometry(0.13, 0.12, 0.55, 14), green, side * 0.25, 0.08, 0).rotation.z = side * 1.25;
    const elbow = new Group();
    elbow.position.set(side * 0.5, 0.2, 0);
    shoulder.add(elbow);
    part(elbow, new SphereGeometry(0.13, 12, 10), green, 0, 0, 0);
    part(elbow, new CylinderGeometry(0.12, 0.1, 0.5, 14), green, 0, -0.24, 0.02);
    part(elbow, new SphereGeometry(0.15, 14, 12), green, 0, -0.52, 0.03).scale.set(1, 0.9, 1.1);
    return shoulder;
  });
  const legs = [-1, 1].map((side) => {
    const hip = new Group();
    hip.position.set(side * 0.3, 0.55, 0);
    group.add(hip);
    part(hip, new CylinderGeometry(0.15, 0.14, 0.5, 14), green, 0, -0.25, 0);
    part(hip, new SphereGeometry(0.2, 16, 12), dark, side * 0.03, -0.5, 0.08).scale.set(1, 0.5, 1.4);
    return hip;
  });

  return {
    group,
    skins: [green],
    pose({ mood, age, height }, { calm }) {
      const winding = mood === "wind";
      const spitting = mood === "spit" || mood === "again";
      const wobble = calm ? 0 : Math.sin(age * 4);
      const tall = winding ? 1.08 : mood === "hop" && height > 0 ? 0.92 : 1;
      const wide = 1 / Math.sqrt(tall);
      body.scale.set(wide + wobble * 0.02, tall - wobble * 0.02, wide);
      body.rotation.x = winding ? -0.18 : spitting ? 0.12 : 0;
      mouth.scale.y = winding ? 1.6 : spitting ? 1.9 : 1 + (calm ? 0 : Math.max(0, Math.sin(age * 2)) * 0.15);
      arms.forEach((arm, i) => {
        arm.rotation.z = (i ? 1 : -1) * (winding ? 0.4 : calm ? 0 : Math.sin(age * 3) * 0.12);
        arm.rotation.x = spitting ? -0.5 : 0;
      });
      const step = mood === "walk" ? Math.sin(age * 7) * 0.4 : 0;
      legs[0].rotation.x = step;
      legs[1].rotation.x = -step;
    },
  };
}
