// Leo in 3D: the same boy, in the same starting gear, as in view/leo.ts.

import {
  BoxGeometry,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  AdditiveBlending,
  GreaterDepth,
  Group,
  LatheGeometry,
  Mesh,
  MeshBasicMaterial,
  RingGeometry,
  SphereGeometry,
  TorusGeometry,
  Vector2,
} from "three";
import { isSwimming } from "../rules";
import { SWING_SECONDS } from "../rules/sword";
import { holdsBall } from "../rules/ball";
import { bakeJoints } from "./bake";
import { color, material, part } from "./make";
import { poseOf } from "./poses";
import type { Layer } from "./types";

const SCALE = 1.08;
/** How long he squashes for when he lands, in seconds. */
const LANDING = 0.16;
/** And how long his arms come down for when he throws. */
const THROW = 0.2;
/** A swing goes from his left to his right, this far each way in radians. */
const SWING = 1.5;
const TRAIL_PARTS = 20;

/** An arm or a leg: `top` turns at the shoulder or hip, `bend` at the elbow
 *  or knee. */
interface Limb {
  readonly top: Group;
  readonly bend: Group;
}

export function drawLeo(): Layer {
  // The light washes colours out, so skin and tunic are a little deeper here
  // than in the pictures of him.
  const skin = material("#eebb92", { roughness: 0.6 });
  const hair = material("#2b1e18");
  const cloak = material("#2a4f86", { roughness: 0.85, side: DoubleSide });
  const tunic = material("#a54a22", { roughness: 0.9 });
  const linen = material("#efe3c8", { roughness: 0.85 });
  const leather = material("#5a3a1e", { roughness: 0.65 });
  const cuff = material("#7a5230", { roughness: 0.7 });
  const gold = material("#e0b030", { metalness: 0.7, roughness: 0.3 });
  const steel = material("#e8eef5", { metalness: 0.6, roughness: 0.3 });
  const eye = material("#2a1c14", { roughness: 0.2 });
  const white = material("#ffffff", { roughness: 0.3 });
  const mouthColor = material("#8a4a3a");

  const group = new Group();

  const legs = [-1, 1].map((side): Limb => {
    const top = new Group();
    top.position.set(side * 0.072, 0.39, 0);
    group.add(top);
    part(top, new CylinderGeometry(0.06, 0.052, 0.19, 12), linen, 0, -0.095, 0);
    const bend = new Group();
    bend.position.y = -0.19;
    top.add(bend);
    part(bend, new SphereGeometry(0.052, 10, 8), linen, 0, 0, 0);
    part(bend, new CylinderGeometry(0.049, 0.043, 0.12, 12), leather, 0, -0.08, 0);
    part(bend, new CylinderGeometry(0.057, 0.055, 0.035, 12), cuff, 0, -0.05, 0);
    part(bend, new BoxGeometry(0.088, 0.06, 0.16), leather, 0, -0.165, 0.03);
    part(bend, new SphereGeometry(0.045, 10, 8), leather, 0, -0.16, 0.1).scale.set(1, 0.7, 1);
    return { top, bend };
  });

  const body = new Group();
  body.position.y = 0.39;
  group.add(body);
  const hem = part(body, new CylinderGeometry(0.13, 0.17, 0.14, 16, 1, true), tunic.clone(), 0, -0.02, 0);
  (hem.material as typeof tunic).side = DoubleSide;
  hem.scale.z = 0.8;
  const profile = [
    [0.001, 0],
    [0.125, 0],
    [0.12, 0.08],
    [0.125, 0.18],
    [0.145, 0.27],
    [0.155, 0.31],
    [0.13, 0.35],
    [0.05, 0.37],
    [0.001, 0.37],
  ].map(([r, y]) => new Vector2(r, y));
  part(body, new LatheGeometry(profile, 20), tunic, 0, 0, 0).scale.set(1.03, 0.88, 0.76);
  part(body, new CylinderGeometry(0.132, 0.132, 0.04, 20), leather, 0, 0.05, 0).scale.z = 0.76;
  part(body, new BoxGeometry(0.05, 0.045, 0.02), gold, 0, 0.05, 0.1);
  part(body, new BoxGeometry(0.055, 0.06, 0.035), cuff, 0.085, 0.005, 0.1);
  // The shirt at his neck.
  const shirt = part(body, new ConeGeometry(0.035, 0.07, 3), linen, 0, 0.27, 0.098);
  shirt.rotation.z = Math.PI;
  shirt.scale.z = 0.4;

  // The cloak hangs open at the front, with its hood down around his neck.
  const cape = new Group();
  cape.position.y = 0.32;
  body.add(cape);
  const open = 1.15;
  const cloth = part(cape, new CylinderGeometry(0.13, 0.25, 0.46, 20, 1, true, open, 2 * Math.PI - open * 2), cloak, 0, -0.22, 0);
  cloth.scale.z = 0.85;
  const hood = part(body, new TorusGeometry(0.098, 0.034, 10, 22), cloak, 0, 0.305, -0.014);
  hood.rotation.x = Math.PI / 2;
  hood.scale.set(1.15, 1, 1);
  part(body, new SphereGeometry(0.1, 14, 10), cloak, 0, 0.33, -0.1).scale.set(1.05, 0.8, 0.6);
  part(body, new SphereGeometry(0.018, 10, 8), gold, 0, 0.283, 0.108);

  const arms = [-1, 1].map((side): Limb => {
    const top = new Group();
    top.position.set(side * 0.16, 0.29, 0.015);
    body.add(top);
    part(top, new SphereGeometry(0.052, 12, 10), tunic, 0, 0, 0);
    part(top, new CylinderGeometry(0.045, 0.04, 0.16, 12), tunic, 0, -0.08, 0);
    const bend = new Group();
    bend.position.y = -0.16;
    top.add(bend);
    part(bend, new SphereGeometry(0.04, 10, 8), tunic, 0, 0, 0);
    part(bend, new CylinderGeometry(0.036, 0.031, 0.13, 12), skin, 0, -0.065, 0);
    part(bend, new SphereGeometry(0.036, 12, 10), skin, 0, -0.155, 0).scale.set(0.85, 1.05, 0.7);
    return { top, bend };
  });

  part(body, new CylinderGeometry(0.042, 0.046, 0.06, 12), skin, 0, 0.345, 0);
  const head = new Group();
  head.position.y = 0.5;
  body.add(head);
  drawHead(head, { skin, hair, eye, white, mouthColor });

  const shield = new Group();
  body.add(shield);
  part(shield, new CylinderGeometry(0.15, 0.15, 0.03, 24), material("#8a5a2e"), 0, 0, 0).rotation.x = Math.PI / 2;
  part(shield, new TorusGeometry(0.15, 0.015, 6, 28), gold, 0, 0, 0.01);
  part(shield, new SphereGeometry(0.035, 12, 8), gold, 0, 0, 0.015);

  // The sword rests on his back, over the cloak.
  const sword = new Group();
  sword.position.set(0.1, 0.4, -0.2);
  sword.rotation.set(0.08, 0, 2.55);
  body.add(sword);
  part(sword, new BoxGeometry(0.028, 0.1, 0.028), leather, 0, -0.05, 0);
  part(sword, new BoxGeometry(0.14, 0.03, 0.03), gold, 0, 0.01, 0);
  part(sword, new BoxGeometry(0.045, 0.36, 0.012), steel, 0, 0.2, 0);
  part(sword, new ConeGeometry(0.023, 0.05, 4), steel, 0, 0.405, 0);

  // In a swing it is out in front of him, longer than it looks on his back.
  const drawn = new Group();
  drawn.position.y = 0.52;
  group.add(drawn);
  part(drawn, new BoxGeometry(0.04, 0.04, 0.15), leather, 0, 0, 0.08);
  part(drawn, new BoxGeometry(0.22, 0.04, 0.05), gold, 0, 0, 0.17);
  part(drawn, new BoxGeometry(0.06, 0.015, 0.62), steel, 0, 0, 0.5);
  part(drawn, new ConeGeometry(0.03, 0.08, 4), steel, 0, 0, 0.85).rotation.x = Math.PI / 2;

  // He is about seventy shapes, each drawn again for his shadow and outline.
  bakeJoints(group, material("#ffffff", { vertexColors: true, roughness: 0.7, side: DoubleSide }));
  const outline = addOutline(group);
  const sweep = new RingGeometry(0.3, 1.02, TRAIL_PARTS, 1, -SWING - Math.PI / 2, SWING * 2);
  sweep.rotateX(-Math.PI / 2);
  const glow = new MeshBasicMaterial({ color: "#fffbe6", transparent: true, side: DoubleSide, blending: AdditiveBlending, depthWrite: false });
  const trail = new Mesh(sweep, glow);
  trail.position.y = 0.52;
  group.add(trail);
  group.rotation.order = "YXZ";

  let stride = 0;
  let sinceLanding = LANDING;
  /** How far up the shield is, from 0 to 1. */
  let raised = 0;
  let jolt = 0;
  let throwing = 0;

  return {
    group,
    draw({ state, events, seconds, time, calm, height }) {
      const { leo, lost } = state;
      if (events.some((e) => e.type === "landed")) sinceLanding = 0;
      if (events.some((e) => e.type === "ballThrown")) throwing = THROW;
      throwing = Math.max(0, throwing - seconds);
      const ground = height(leo.x, leo.z);
      // He flickers while nothing can hurt him.
      group.visible = leo.safe <= 0 || lost || calm || Math.floor(time * 16) % 2 === 0;
      if (leo.walking) stride += seconds * 11;
      sinceLanding += seconds;
      const inAir = leo.height > 0;
      const swing = leo.walking && !inAir ? Math.sin(stride) * 0.7 : 0;
      const bob = leo.walking && !inAir ? Math.abs(Math.sin(stride)) * 0.04 : 0;
      const swimming = isSwimming(leo);
      const float = swimming && !calm ? Math.sin(time * 3) * 0.03 : 0;
      group.position.set(leo.x, ground + leo.height + (swimming ? 0 : bob) - 0.3 * leo.swim + float, leo.z);
      group.rotation.set(leo.swim * (leo.walking ? 0.6 : 0.15), leo.face, 0);

      const landing = Math.max(0, LANDING - sinceLanding);
      const tall = inAir ? 1 + Math.max(-0.08, Math.min(0.1, leo.rise * 0.015)) : 1 - landing * 1.4;
      const wide = 1 + (1 - tall) * 0.6;
      group.scale.set(SCALE * wide, SCALE * tall, SCALE * wide);

      const hips = inAir ? [-0.7, 0.35] : [swing, -swing];
      legs.forEach(({ top, bend }, i) => {
        top.rotation.x = hips[i];
        bend.rotation.x = hips[i] < -0.6 ? -hips[i] * 0.95 : Math.max(0, hips[i]) * 0.9 + (inAir ? 0.5 : 0);
      });
      arms.forEach(({ top, bend }, i) => {
        const side = i ? 1 : -1;
        top.rotation.x = inAir ? -1.9 : side * swing * 0.8;
        top.rotation.z = side * (inAir ? 0.35 : 0.12);
        bend.rotation.x = inAir ? -0.15 : -0.3;
      });
      const swung = leo.swing ? leo.swing.time / SWING_SECONDS : 1;
      drawn.visible = trail.visible = swung < 1;
      sword.visible = swung >= 1;
      if (swung < 1) {
        const eased = 1 - (1 - swung) * (1 - swung);
        drawn.rotation.set(0.15, SWING - 2 * SWING * eased, 0);
        // The trail covers what the sword has passed.
        const passed = Math.round(eased * TRAIL_PARTS);
        sweep.setDrawRange((TRAIL_PARTS - passed) * 6, passed * 6);
        glow.opacity = 0.55 * (1 - swung * 0.5);
        arms[1].top.rotation.x = -1.2;
      }

      throwing = events.some((e) => e.type === "threw" || e.type === "ballThrown" || e.type === "tossed") ? THROW : throwing - seconds;
      if (leo.carry || holdsBall(state))
        arms.forEach(({ top, bend }, i) => {
          top.rotation.set(-2.9, 0, i ? 0.15 : -0.15);
          bend.rotation.x = -0.15;
        });
      else if (throwing > 0) for (const { top } of arms) top.rotation.set(-1.4 - (throwing / THROW) * 1.2, 0, 0);
      else if (swimming) {
        const stroke = calm && !leo.walking ? 0 : time * (leo.walking ? 7 : 3);
        arms.forEach(({ top }, i) => top.rotation.set(-1.5 + Math.sin(stroke + i * Math.PI) * 1.5, 0, i ? 0.2 : -0.2));
        legs.forEach(({ top }, i) => (top.rotation.x = Math.sin(stroke * 1.6) * (i ? -0.5 : 0.5)));
      }

      const pose = poseOf(state);
      legs.forEach(({ top }, i) => (top.rotation.z = (i ? 1 : -1) * (pose?.astride ?? 0)));
      if (pose) {
        legs.forEach(({ top, bend }, i) => {
          top.rotation.x = pose.hips[i];
          bend.rotation.x = pose.knees;
        });
        arms.forEach(({ top, bend }, i) => {
          top.rotation.set(pose.shoulders[i], 0, (i ? 1 : -1) * (pose.armsOut ?? 0));
          bend.rotation.x = pose.elbows;
        });
        group.scale.setScalar(SCALE);
        if (pose.up) group.position.y = ground + pose.up;
      }

      // The shield hangs on his left arm, and comes round to the front.
      raised += ((leo.shield ? 1 : 0) - raised) * (calm ? 1 : Math.min(1, seconds * 16));
      jolt = events.some((e) => e.type === "clang") ? 0.15 : jolt - seconds;
      const hang = arms[0].top.rotation.x;
      const beside = 1 - raised;
      shield.visible = !swimming;
      shield.position.set(
        -0.235 * beside - 0.03 * raised,
        (0.29 - Math.cos(hang) * 0.26) * beside + 0.22 * raised,
        (0.015 - Math.sin(hang) * 0.26) * beside + (jolt > 0 ? 0.3 : 0.35) * raised,
      );
      shield.rotation.y = (-Math.PI / 2) * beside;
      shield.scale.setScalar(1 + raised * 0.25);
      if (raised > 0.05) {
        arms[0].top.rotation.x = -1.35 * raised;
        arms[0].top.rotation.z = 0.3 * raised;
      }
      const asleep = leo.busy === "sleeping";
      if (asleep) group.rotation.x = -Math.PI / 2;
      else if (pose) group.rotation.x = pose.lean ?? 0;
      if (asleep) sword.visible = shield.visible = false;
      // He sinks into the covers, which don't hide him.
      outline.visible = !asleep;
      if (asleep) for (const { top, bend } of [...legs, ...arms]) top.rotation.x = bend.rotation.x = 0;
      cape.rotation.x = (leo.walking ? 0.22 + Math.sin(stride * 2) * 0.04 : 0.04) + (inAir ? 0.25 : 0);
    },
  };
}

type Material = ReturnType<typeof material>;

function drawHead(head: Group, { skin, hair, eye, white, mouthColor }: Record<"skin" | "hair" | "eye" | "white" | "mouthColor", Material>) {
  part(head, new SphereGeometry(0.145, 28, 24), skin, 0, 0, 0).scale.set(0.97, 0.98, 0.96);
  for (const side of [-1, 1]) {
    part(head, new SphereGeometry(0.045, 14, 10), skin, side * 0.058, -0.048, 0.07).scale.set(1, 0.8, 0.75);
    // Ears that stick out.
    part(head, new SphereGeometry(0.036, 10, 8), skin, side * 0.148, -0.015, -0.005).scale.set(0.6, 1.1, 0.8);
    part(head, new SphereGeometry(0.027, 14, 12), eye, side * 0.05, -0.012, 0.12).scale.set(1, 1.15, 0.5);
    part(head, new SphereGeometry(0.008, 6, 6), white, side * 0.05 + 0.008, 0, 0.134);
  }
  part(head, new SphereGeometry(0.012, 10, 8), skin, 0, -0.042, 0.14).scale.set(1.2, 0.85, 0.8);
  const smile = part(head, new TorusGeometry(0.026, 0.005, 6, 14, Math.PI * 0.7), mouthColor, 0, -0.055, 0.132);
  smile.rotation.z = Math.PI * 1.15;

  // Shaggy hair with a fringe.
  const cap = part(head, new SphereGeometry(0.157, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.5), hair, 0, 0.012, -0.012);
  cap.scale.set(0.98, 1.02, 1.02);
  cap.rotation.x = -0.28;
  part(head, new SphereGeometry(0.153, 20, 14, Math.PI * 0.9, Math.PI * 1.2, 0, Math.PI * 0.68), hair, 0, 0, -0.006);
  const tufts = [
    [-0.09, 0.068, 0.095, 1.25, 0.5, 0.9],
    [-0.055, 0.075, 0.115, 1.35, 0.3, 1],
    [-0.012, 0.08, 0.125, 1.4, 0.05, 1.05],
    [0.035, 0.077, 0.12, 1.38, -0.2, 1],
    [0.08, 0.07, 0.1, 1.25, -0.5, 0.9],
    [-0.05, 0.14, 0.03, 0.5, 0.5, 1],
    [0.045, 0.14, 0, 0.2, -0.45, 0.95],
    [0, 0.13, -0.08, -0.5, 0, 1.05],
    [-0.09, 0.06, -0.09, -0.9, 0.6, 1],
    [0.09, 0.06, -0.09, -0.9, -0.6, 1],
  ];
  for (const [x, y, z, tip, lean, size] of tufts) {
    const tuft = part(head, new SphereGeometry(0.038 * size, 12, 10), hair, x, y, z);
    tuft.scale.set(1, 1.7, 0.7);
    tuft.rotation.set(tip, 0, lean);
  }
  // Shadows from his own hair would hide his face.
  head.traverse((o) => {
    o.receiveShadow = false;
  });
}

/** Show him as a gold shape where something is in front of him. */
function addOutline(group: Group): MeshBasicMaterial {
  const gold = new MeshBasicMaterial({ color: color("#d9a93a"), depthFunc: GreaterDepth, depthWrite: false, fog: false, side: DoubleSide });
  const meshes: Mesh[] = [];
  group.traverse((o) => {
    if (o instanceof Mesh) meshes.push(o);
  });
  for (const mesh of meshes) {
    // The gold goes first, and he is drawn over his own part of it.
    mesh.renderOrder = 5;
    const shape = new Mesh(mesh.geometry, gold);
    shape.renderOrder = 4;
    mesh.add(shape);
  }
  return gold;
}
