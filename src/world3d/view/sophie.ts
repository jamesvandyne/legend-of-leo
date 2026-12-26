// Sophie, Leo's grey schnoodle: a schnauzer's shape with a soft coat, a pale
// beard and eyebrows.

import { BoxGeometry, ConeGeometry, CylinderGeometry, Group, IcosahedronGeometry, SphereGeometry } from "three";
import { SWIMMING } from "../rules";
import { material, part, roughen } from "./make";
import { mergeShapes } from "./merge";
import { createPuffs } from "./puffs";
import { createRipples } from "./ripples";
import type { Layer } from "./types";

const SCALE = 1.3;
const BARK_SECONDS = 0.3;
const BITS = ["#ffffff", "#bfc3c6"];

export function drawSophie(): Layer {
  const { root, head, ears, legs, tail, tongue } = model();
  const puffs = createPuffs();
  const ripples = createRipples();
  const group = new Group();
  group.add(root, puffs.mesh, ripples.group);

  let stride = 0;
  let barking = 0;
  let nextRipple = 0;
  let last = { x: 0, z: 0 };

  return {
    group,
    draw({ state: { sophie, lost, place }, events, seconds, time, calm, height }) {
      const { x, z, task, there, depth, walking } = sophie;
      const asleep = there && task?.type === "nap";
      const sitting = there && task?.type === "seat" ? task : null;
      const swimming = depth > SWIMMING;
      const inAir = sophie.height > 0 && !sitting;
      // Nothing sways by itself with reduced motion.
      const now = calm ? 0 : time;
      const ground = height(x, z);

      if (walking) stride += Math.min(1, Math.hypot(x - last.x, z - last.z)) * 9;
      last = { x, z };
      barking -= seconds;
      if (events.some((e) => e.type === "barked")) barking = BARK_SECONDS;
      if (events.some((e) => e.type === "caughtUp")) puffs.puff(x, ground + 0.3, z, BITS, 10, 1.5);
      puffs.animate(seconds);
      nextRipple -= seconds;
      if (swimming && nextRipple <= 0 && (walking || !calm)) {
        nextRipple = walking ? 0.3 : 0.8;
        ripples.add(x, z);
      }
      ripples.group.visible = !place.camera;
      ripples.animate(seconds);

      const step = walking ? Math.sin(stride) : 0;
      const bob = swimming ? Math.sin(now * 3.5) * 0.02 : Math.abs(step) * 0.03;
      root.position.set(x, ground + sophie.height + (asleep ? 0.16 + Math.sin(now * 1.6) * 0.01 : sitting ? 0 : bob - 0.24 * depth), z);
      root.rotation.set(sitting ? (sitting.lean ?? 0) : inAir ? -sophie.rise * 0.04 : swimming ? -0.15 : 0, sophie.face, asleep ? 1.35 : 0);

      const paddle = swimming && (walking || !calm) ? Math.sin(time * 14) * 0.8 : 0;
      legs.forEach((leg, i) => (leg.rotation.x = (i === 0 || i === 3 ? 1 : -1) * (step * 0.7 + paddle)));
      const bark = barking > 0 ? Math.sin(((BARK_SECONDS - barking) / BARK_SECONDS) * Math.PI) : 0;
      const excited = walking || barking > 0;
      tail.rotation.z = asleep ? 0 : Math.sin((excited ? time * 16 : now * 8)) * (lost ? 0.1 : 0.6);
      head.rotation.x = asleep ? 0.3 : -bark * 0.35 + (walking ? 0 : Math.sin(now * 1.3) * 0.05);
      head.rotation.z = walking || asleep ? 0 : Math.sin(now * 0.7) * 0.12;
      ears.forEach((ear, i) => {
        ear.rotation.z = (i ? -1 : 1) * (bark * 0.3 + Math.abs(step) * 0.12);
        ear.rotation.x = inAir ? -0.4 : bark * -0.3;
      });
      tongue.visible = !asleep && (walking || barking <= 0);
    },
  };
}

function model() {
  const fur = material("#6b6f73");
  const light = material("#b3b7ba");
  const dark = material("#3f4347");
  const black = material("#111114", { roughness: 0.3 });
  const pink = material("#e88b95", { roughness: 0.6 });
  const soft = (radius: number, amount = 0.18) => roughen(new IcosahedronGeometry(radius, 2), amount, "soft");
  const pivot = (parent: Group, x: number, y: number, z: number) => {
    const group = new Group();
    group.position.set(x, y, z);
    parent.add(group);
    return group;
  };

  const root = new Group();
  part(root, soft(1, 0.1), fur, 0, 0.36, 0).scale.set(0.17, 0.15, 0.3);
  part(root, soft(1, 0.1), dark, 0, 0.44, -0.02).scale.set(0.14, 0.07, 0.25);
  part(root, soft(0.1, 0.3), light, 0, 0.3, 0.22).scale.set(1.1, 1.3, 0.8);
  part(root, soft(0.08, 0.3), light, 0, 0.25, 0.05).scale.set(1.4, 0.8, 2.2);

  const head = pivot(root, 0, 0.55, 0.3);
  part(head, new BoxGeometry(0.19, 0.16, 0.19), fur, 0, 0, 0);
  part(head, new BoxGeometry(0.15, 0.11, 0.2), fur, 0, -0.025, 0.17);
  for (const side of [-1, 1]) {
    part(head, new BoxGeometry(0.075, 0.035, 0.09), light, side * 0.05, 0.085, 0.1).rotation.set(-0.35, 0, -side * 0.2);
    part(head, soft(0.05, 0.3), light, side * 0.045, -0.05, 0.25).scale.set(1, 1, 1.2);
  }
  part(head, soft(0.08, 0.35), light, 0, -0.12, 0.2).scale.set(1.05, 1.45, 1.15);
  mergeShapes(head, 0.95);
  // Her eyes and nose shine, so they are apart from her fur.
  const face = pivot(head, 0, 0, 0);
  for (const side of [-1, 1]) part(face, new SphereGeometry(0.024, 8, 6), black, side * 0.05, 0.04, 0.1);
  part(face, new BoxGeometry(0.06, 0.045, 0.04), black, 0, 0.01, 0.28);
  mergeShapes(face, 0.3);
  const tongue = part(head, new BoxGeometry(0.035, 0.01, 0.05), pink, 0, -0.1, 0.27);
  const ears = [-1, 1].map((side) => {
    const ear = pivot(head, side * 0.075, 0.08, 0.02);
    part(ear, new ConeGeometry(0.055, 0.11, 3), dark, side * 0.02, 0.01, 0.04).rotation.set(1.9, 0, -side * 0.25);
    mergeShapes(ear, 0.95);
    return ear;
  });

  const legs = [
    [-1, 1],
    [1, 1],
    [-1, -1],
    [1, -1],
  ].map(([side, end]) => {
    const leg = pivot(root, side * 0.095, 0.27, end * 0.19);
    part(leg, new CylinderGeometry(0.042, 0.038, 0.16, 8), fur, 0, -0.07, 0);
    part(leg, soft(0.055, 0.3), light, 0, -0.19, 0.01).scale.set(1, 1.4, 1.05);
    mergeShapes(leg, 0.95);
    return leg;
  });

  const tail = pivot(root, 0, 0.47, -0.29);
  part(tail, new CylinderGeometry(0.025, 0.032, 0.11, 6), fur, 0, 0.05, 0);
  part(tail, soft(0.035, 0.3), fur, 0, 0.11, 0);
  tail.rotation.x = -0.25;
  mergeShapes(tail, 0.95);

  mergeShapes(root, 0.95);
  root.rotation.order = "YXZ";
  root.scale.setScalar(SCALE);
  return { root, head, ears, legs, tail, tongue };
}
