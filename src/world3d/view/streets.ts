// What streets have, for the town and the city: the ground, the lines on the
// road, lamps, benches and café tables.

import { ConeGeometry, CylinderGeometry, DoubleSide, Group, SphereGeometry } from "three";
import type { Spot, WorldMap } from "../rules";
import { squareAt } from "../rules/map";
import { smoothNoise } from "../rules/noise";
import { groundShare } from "../rules/map";
import { thingsAround, type Height } from "./land";
import { color } from "./make";
import type { Paint } from "./nature";
import { createPile, type Pile } from "./pile";

const IRON = "#2f3b36";
const WOOD = "#8a5a34";

/** Flat ground with raised pavements, and hills past the edge. */
export const streetHeight =
  (map: WorldMap): Height =>
  (x, z) => {
    const raised = groundShare(map, x, z, "pavement") + groundShare(map, x, z, "plaza");
    const bumps = (smoothNoise(x * 1.3 + 50, z * 1.3) - 0.5) * 0.03;
    const hills = squareAt(map, x, z) < 0 ? smoothNoise(x * 0.3, z * 0.3) * 0.5 : 0;
    return 0.07 * raised + bumps + hills - 0.5 * groundShare(map, x, z, "water");
  };

/** Roads, pavements, and squares of paving on grass. `around` is what lies
 *  past the edge of the map, as two colours it varies between. */
export function paintStreets(map: WorldMap, around: readonly [string, string]): Paint {
  const grass = [color("#4f8a34"), color("#6aa443")];
  const outside = around.map(color);
  const mud = color("#574a30");
  const pondBed = color("#2e4636");
  const kinds = [
    ["road", color("#55595f"), color("#474b51")],
    ["pavement", color("#c8c1b2"), color("#aaa395")],
    ["plaza", color("#c7ae84"), color("#9c8160")],
  ] as const;
  const mixed = color("#ffffff");
  return (c, x, z) => {
    const patches = smoothNoise(x * 0.6, z * 0.6);
    const specks = smoothNoise(x * 2.7 + 9, z * 2.7);
    if (squareAt(map, x, z) < 0) {
      c.copy(outside[0]).lerp(outside[1], patches * 0.4);
      return;
    }
    c.copy(grass[0]).lerp(grass[1], patches * 0.75 + specks * 0.25);
    const checks = ((Math.floor(x) + Math.floor(z)) % 2) * 0.5;
    for (const [kind, light, dark] of kinds) {
      const share = groundShare(map, x, z, kind);
      if (!share) continue;
      const how = kind === "road" ? specks : kind === "pavement" ? specks * 0.6 : checks + specks * 0.3;
      c.lerp(mixed.copy(light).lerp(dark, how), Math.min(1, share * 1.6));
    }
    const inWater = groundShare(map, x, z, "water");
    if (inWater) c.lerp(inWater > 0.5 ? pondBed : mud, Math.min(1, inWater * 1.7));
    c.multiplyScalar(1 - (thingsAround(map, x, z, "tree") + thingsAround(map, x, z, "building")) * 0.07);
  };
}

/** One line of dashes along the middle of a road, wherever it is road. */
export function drawRoadLine(pile: Pile, map: WorldMap, height: Height, along: "x" | "z", at: number): void {
  const end = along === "x" ? map.width : map.depth;
  for (let i = 2.5; i < end - 2; i += 1.6) {
    const [x, z] = along === "x" ? [i, at] : [at, i];
    if (map.ground[squareAt(map, x, z)] !== "road") continue;
    pile.box([0.7, 0.012, 0.09], "#f2efe4", x, height(x, z) + 0.005, z, { turn: [0, along === "x" ? 0 : Math.PI / 2, 0] });
  }
}

/** Street lamps. */
export function drawLamps(spots: readonly Spot[], height: Height): Group {
  const group = new Group();
  const posts = createPile();
  const lights = createPile();
  for (const { x, z } of spots) {
    const y = height(x, z);
    posts.add(new CylinderGeometry(0.045, 0.07, 2, 8), IRON, x, y + 1, z);
    posts.add(new ConeGeometry(0.2, 0.16, 10), IRON, x, y + 2.22, z);
    lights.add(new SphereGeometry(0.15, 12, 10), "#fff3c4", x, y + 2.05, z);
  }
  const globes = lights.mesh({ emissive: color("#ffd77a"), emissiveIntensity: 0.9 });
  globes.castShadow = false;
  group.add(posts.mesh({ roughness: 0.5, metalness: 0.4 }), globes);
  return group;
}

/** A bench around the pile's own spot, to sit on facing its south. */
export function drawBench(pile: Pile): void {
  pile.box([0.9, 0.06, 0.32], WOOD, 0, 0.36, 0);
  pile.box([0.9, 0.24, 0.05], WOOD, 0, 0.55, -0.15);
  for (const side of [-1, 1]) pile.box([0.05, 0.36, 0.3], IRON, side * 0.4, 0.18, 0);
}

/** A café table with a stool each side. */
export function drawCafeTable(pile: Pile): void {
  pile.add(new CylinderGeometry(0.34, 0.34, 0.05, 20), IRON, 0, 0.72, 0);
  pile.add(new CylinderGeometry(0.03, 0.03, 0.72, 8), IRON, 0, 0.36, 0);
  pile.add(new CylinderGeometry(0.2, 0.22, 0.04, 16), IRON, 0, 0.02, 0);
  for (const side of [-1, 1]) {
    pile.add(new CylinderGeometry(0.17, 0.17, 0.04, 14), "#6f4e37", side * 0.55, 0.45, 0);
    pile.add(new CylinderGeometry(0.02, 0.02, 0.45, 6), IRON, side * 0.55, 0.22, 0);
  }
}

/** A cup of coffee standing at a height. */
export function drawCup(pile: Pile, x: number, y: number, z: number): void {
  pile.add(new CylinderGeometry(0.05, 0.04, 0.09, 12), "#ffffff", x, y + 0.045, z);
  pile.add(new CylinderGeometry(0.042, 0.042, 0.01, 12), "#4a2c1a", x, y + 0.088, z);
}

/** An umbrella over a table: `cloth` is seen from both sides. */
export function drawUmbrella(pile: Pile, cloth: Pile): void {
  pile.add(new CylinderGeometry(0.025, 0.025, 1.2, 6), IRON, 0, 1.3, 0);
  for (let i = 0; i < 8; i++)
    cloth.add(new ConeGeometry(0.75, 0.32, 1, 1, true, (i * Math.PI) / 4, Math.PI / 4), i % 2 ? "#f5ecd8" : "#6f4e37", 0, 1.78, 0);
}

/** How the cloth of umbrellas is made. */
export const CLOTH = { side: DoubleSide } as const;
