// The desert's plants: three kinds of cactus, and palm trees.

import { CylinderGeometry, SphereGeometry, type Mesh } from "three";
import type { Spot } from "../rules";
import { hash } from "../rules/noise";
import type { Cactus } from "../rules/places/desert";
import type { Height } from "./land";
import { color, many, material, shadowed, type Placed } from "./make";
import { createPile } from "./pile";

type Size = Placed["size"];

/** Every cactus, in a mesh of stems, one of round parts and one of flowers. */
export function drawCacti(cacti: readonly Cactus[], height: Height): Mesh[] {
  const greens = ["#3f7d3a", "#4a8a3e", "#357033"].map(color);
  const petals = ["#ff5e8a", "#ffd34d", "#ff8a3d"].map(color);
  const stems: Placed[] = [];
  const balls: Placed[] = [];
  const flowers: Placed[] = [];
  const add = (list: Placed[], colors: typeof greens) => (x: number, y: number, z: number, size: Size, tip?: Placed["tip"]) =>
    void list.push({ x, y, z, size, tip, color: colors[list.length % colors.length] });
  const stem = add(stems, greens);
  const ball = add(balls, greens);
  const flower = add(flowers, petals);

  for (const { x, z, kind, size: s, turn } of cacti) {
    const y = height(x, z) - 0.05;
    if (kind === "saguaro") {
      const tall = 1.5 * s;
      stem(x, y + tall / 2, z, [0.17 * s, tall, 0.17 * s]);
      ball(x, y + tall, z, [0.17 * s, 0.17 * s, 0.17 * s]);
      for (const side of [-1, 1]) {
        // Some have an arm missing.
        if (hash(x * 3, z + side) < 0.25) continue;
        const from = y + (0.55 + hash(x, z * side) * 0.3) * tall;
        const out = 0.32 * s;
        const up = 0.45 * s;
        const dx = Math.cos(turn) * side;
        const dz = Math.sin(turn) * side;
        stem(x + (dx * out) / 2, from, z + (dz * out) / 2, [0.11 * s, out + 0.1, 0.11 * s], [(dz * Math.PI) / 2, (-dx * Math.PI) / 2]);
        stem(x + dx * out, from + up / 2, z + dz * out, [0.11 * s, up, 0.11 * s]);
        ball(x + dx * out, from + up, z + dz * out, [0.11 * s, 0.11 * s, 0.11 * s]);
      }
    } else if (kind === "barrel") {
      ball(x, y + 0.28 * s, z, [0.3 * s, 0.34 * s, 0.3 * s]);
      flower(x, y + 0.62 * s, z, [0.08, 0.05, 0.08]);
    } else {
      ball(x, y + 0.25 * s, z, [0.26 * s, 0.24 * s, 0.07 * s]);
      ball(x + 0.18 * s, y + 0.55 * s, z + 0.02, [0.18 * s, 0.17 * s, 0.06 * s], [0, -0.5]);
      ball(x - 0.16 * s, y + 0.5 * s, z - 0.02, [0.17 * s, 0.16 * s, 0.06 * s], [0, 0.5]);
      flower(x + 0.25 * s, y + 0.72 * s, z, [0.05, 0.05, 0.05]);
      flower(x - 0.24 * s, y + 0.66 * s, z, [0.05, 0.05, 0.05]);
    }
  }
  const skin = material("#ffffff", { roughness: 0.8 });
  const round = new SphereGeometry(1, 12, 8);
  return [
    shadowed(many(new CylinderGeometry(1, 1, 1, 10), skin, stems)),
    shadowed(many(round, skin, balls)),
    shadowed(many(round, material("#ffffff", { roughness: 0.6 }), flowers)),
  ];
}

/** Palm trees with leaning trunks and coconuts, in one mesh. */
export function drawPalms(palms: readonly Spot[], height: Height): Mesh {
  const pile = createPile();
  for (const { x, z } of palms) {
    const palm = pile.at(x, height(x, z) - 0.05, z, hash(x, z) * 6);
    let up = 0;
    let across = 0;
    for (let i = 0; i < 6; i++) {
      across += i * 0.025;
      palm.add(new CylinderGeometry(0.11 - i * 0.008, 0.13 - i * 0.008, 0.45, 8), "#8a6a44", across, up + 0.22, 0, { turn: [0, 0, -0.05 * i] });
      up += 0.42;
    }
    for (let i = 0; i < 7; i++) {
      const leaf = palm.at(across, up, 0, (i / 7) * Math.PI * 2);
      leaf.add(new SphereGeometry(1, 8, 4), "#4f8f3a", 0.55, -0.15, 0, { size: [0.7, 0.05, 0.16], turn: [0, 0, -0.35] });
    }
    for (let i = 0; i < 3; i++)
      palm.add(new SphereGeometry(0.08, 8, 6), "#5a3a1c", across + Math.cos(i * 2) * 0.1, up - 0.08, Math.sin(i * 2) * 0.1);
  }
  return pile.mesh();
}
