// Dokka, drawn by the game's first player: a red smiling face with a white
// rim, striped horns, a blue body with a zigzag and a curly tail.

import {
  BoxGeometry,
  ConeGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  Shape,
  SphereGeometry,
  TorusGeometry,
  type CanvasTexture,
} from "three";
import { seededRng } from "../../rules/noise";
import { material, painted, part, shadowed } from "../make";
import type { FoeLook } from "./types";

const TAU = Math.PI * 2;

function face(): CanvasTexture {
  const rng = seededRng(3);
  const texture = painted(256, 256, (g) => {
    const stroke = (draw: () => void) => {
      g.beginPath();
      draw();
      g.stroke();
    };
    g.fillStyle = "#b8262a";
    g.beginPath();
    g.arc(128, 128, 128, 0, TAU);
    g.fill();
    // Crayon marks.
    g.strokeStyle = "rgba(120,10,10,.25)";
    g.lineWidth = 3;
    for (let i = 0; i < 60; i++) {
      const x = rng() * 256;
      const y = rng() * 256;
      stroke(() => {
        g.moveTo(x, y);
        g.lineTo(x + 18, y + 26);
      });
    }
    g.strokeStyle = "#1a1010";
    g.fillStyle = "#141010";
    g.lineWidth = 6;
    g.lineCap = "round";
    for (const [x, wide, high] of [
      [88, 26, 30],
      [168, 22, 24],
    ]) {
      g.beginPath();
      g.ellipse(x, 98, wide, high, 0, 0, TAU);
      g.fill();
    }
    // Lashes and a brow over one eye.
    for (let i = 0; i < 7; i++) {
      const a = -2.9 + i * 0.45;
      stroke(() => {
        g.moveTo(168 + Math.cos(a) * 24, 98 + Math.sin(a) * 26);
        g.lineTo(168 + Math.cos(a) * 38, 98 + Math.sin(a) * 40);
      });
    }
    stroke(() => {
      g.moveTo(140, 62);
      g.lineTo(196, 58);
    });
    // The nose.
    stroke(() => {
      g.moveTo(128, 112);
      g.lineTo(108, 146);
      g.lineTo(150, 146);
      g.closePath();
    });
    g.fillStyle = "#e0544e";
    g.beginPath();
    g.moveTo(128, 128);
    g.lineTo(120, 140);
    g.lineTo(136, 140);
    g.closePath();
    g.fill();
    // The smile.
    stroke(() => {
      g.moveTo(74, 160);
      g.quadraticCurveTo(128, 236, 190, 158);
    });
    stroke(() => {
      g.moveTo(78, 166);
      g.quadraticCurveTo(104, 180, 128, 170);
      g.quadraticCurveTo(152, 182, 184, 164);
    });
    stroke(() => {
      g.moveTo(186, 150);
      g.lineTo(196, 166);
    });
  });
  // The end of a cylinder shows a picture lying on its side.
  texture.center.set(0.5, 0.5);
  texture.rotation = Math.PI / 2;
  return texture;
}

/** A block with rounded corners, its long side running front to back. */
function bodyShape(): ExtrudeGeometry {
  const w = 0.38;
  const h = 0.24;
  const r = 0.12;
  const s = new Shape();
  s.moveTo(-w + r, -h);
  s.lineTo(w - r, -h);
  s.quadraticCurveTo(w, -h, w, -h + r);
  s.lineTo(w, h - r);
  s.quadraticCurveTo(w, h, w - r, h);
  s.lineTo(-w + r, h);
  s.quadraticCurveTo(-w, h, -w, h - r);
  s.lineTo(-w, -h + r);
  s.quadraticCurveTo(-w, -h, -w + r, -h);
  const shape = new ExtrudeGeometry(s, { depth: 0.4, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 3, curveSegments: 8 });
  shape.center();
  shape.rotateY(Math.PI / 2);
  return shape;
}

const ZIGZAG = [
  [-0.16, 0.1],
  [-0.09, -0.02],
  [-0.02, 0.1],
  [0.05, -0.02],
  [0.12, 0.1],
];

export function drawDokka(): FoeLook {
  const group = new Group();
  group.scale.setScalar(1.25);
  // So it leans the way it is facing.
  group.rotation.order = "YXZ";
  const blue = material("#2f6fd8", { roughness: 0.85 });
  const red = material("#b8262a", { roughness: 0.7 });
  const rim = material("#f4f1ea", { roughness: 0.6 });
  const line = material("#2a2a33", { roughness: 0.6 });
  const horn = material("#cfd2d6", { roughness: 0.5 });
  const leg = material("#f2efe8", { roughness: 0.7 });

  const body = new Group();
  body.position.y = 0.38;
  group.add(body);
  part(body, bodyShape(), blue, 0, 0, 0);
  for (const side of [-1, 1]) {
    for (let i = 0; i < ZIGZAG.length - 1; i++) {
      const [z1, y1] = ZIGZAG[i];
      const [z2, y2] = ZIGZAG[i + 1];
      const stripe = new BoxGeometry(0.02, Math.hypot(z2 - z1, y2 - y1), 0.02);
      part(body, stripe, line, side * 0.27, (y1 + y2) / 2 + 0.04, (z1 + z2) / 2 - 0.05).rotation.x = Math.atan2(z2 - z1, y2 - y1);
    }
    part(body, new TorusGeometry(0.06, 0.022, 8, 16, Math.PI * 1.4), rim, side * 0.27, -0.08, -0.12).rotation.set(0, Math.PI / 2, 0.6);
  }

  const head = new Group();
  head.position.set(0, 0.46, 0.42);
  group.add(head);
  const drum = shadowed(new Mesh(new CylinderGeometry(0.3, 0.3, 0.14, 32), [red, new MeshStandardMaterial({ map: face(), roughness: 0.6 }), red]));
  drum.rotation.x = Math.PI / 2;
  head.add(drum);
  part(head, new TorusGeometry(0.305, 0.035, 10, 40), rim, 0, 0, 0);
  part(head, new TorusGeometry(0.305, 0.03, 10, 40), rim, 0, 0, -0.07);
  for (const side of [-1, 1]) {
    const tip = new Group();
    tip.position.set(side * 0.12, 0.26, -0.02);
    tip.rotation.z = -side * 0.18;
    head.add(tip);
    part(tip, new ConeGeometry(0.055, 0.3, 14), horn, 0, 0.15, 0);
    for (let i = 0; i < 3; i++)
      part(tip, new TorusGeometry(0.045 - i * 0.012, 0.007, 6, 16), line, 0, 0.06 + i * 0.07, 0).rotation.x = Math.PI / 2;
  }
  part(head, new TorusGeometry(0.09, 0.018, 8, 18, Math.PI * 1.2), rim, 0.36, 0.1, -0.03).rotation.set(0, Math.PI / 2, -0.6);

  const legs = [
    [-0.15, 0.2],
    [0.15, 0.2],
    [-0.15, -0.2],
    [0.15, -0.2],
  ].map(([x, z]) => {
    const hip = new Group();
    hip.position.set(x, 0.16, z);
    group.add(hip);
    part(hip, new CylinderGeometry(0.06, 0.055, 0.15, 12), leg, 0, -0.07, 0);
    part(hip, new SphereGeometry(0.062, 10, 8), leg, 0, -0.15, 0.02).scale.set(1, 0.6, 1.2);
    return hip;
  });

  const tail = new Group();
  tail.position.set(0, 0.35, -0.42);
  group.add(tail);
  part(tail, new TorusGeometry(0.1, 0.022, 8, 20, Math.PI * 1.5), rim, 0, -0.02, -0.08).rotation.set(0, Math.PI / 2, 0.4);
  part(tail, new TorusGeometry(0.06, 0.02, 8, 16, Math.PI * 1.4), rim, 0, -0.12, -0.2).rotation.set(0, Math.PI / 2, 2.2);

  return {
    group,
    skins: [blue, red],
    pose({ mood, age }, { calm }) {
      const quick = mood === "charge" ? 22 : mood === "walk" ? 9 : 0;
      const step = Math.sin(age * quick) * 0.45;
      legs.forEach((l, i) => (l.rotation.x = i === 0 || i === 3 ? step : -step));
      group.rotation.z = mood === "walk" ? Math.sin(age * 9) * 0.06 : 0;
      group.rotation.x = mood === "charge" ? 0.18 : mood === "wind" ? -0.08 : 0;
      // The shake warns of a charge, so it stays with less motion too.
      head.rotation.z = mood === "wind" ? Math.sin(age * 40) * 0.18 : calm ? 0 : Math.sin(age * 2) * 0.05;
      tail.rotation.y = calm ? 0 : Math.sin(age * 6) * 0.4;
    },
  };
}
