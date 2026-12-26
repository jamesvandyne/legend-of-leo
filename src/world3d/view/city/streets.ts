// The city's streets: the ground, the lines on the road, street lamps and
// traffic lights.

import { BoxGeometry, CylinderGeometry, Group, type InstancedMesh, type MeshStandardMaterial, SphereGeometry } from "three";
import type { Spot, WorldMap } from "../../rules";
import { squareAt, groundShare } from "../../rules/map";
import { smoothNoise } from "../../rules/noise";
import { STREETS_EAST, STREETS_SOUTH } from "../../rules/places/city";
import { joined, tinted } from "../bake";
import { type Height } from "../land";
import { color, many, material, shadowed, type Placed } from "../make";
import type { Paint } from "../nature";
import { signalAt } from "./traffic";

const WHITE = color("#ffffff");

/** Flat roads, with the pavement a step up and the pond a dip down. */
export const streetHeight =
  (map: WorldMap): Height =>
  (x, z) => {
    const road = groundShare(map, x, z, "road");
    const paved = groundShare(map, x, z, "pavement") + groundShare(map, x, z, "plaza");
    const bumps = (smoothNoise(x * 1.3 + 50, z * 1.3) - 0.5) * 0.03 * (1 - road);
    return bumps + 0.07 * paved - 0.5 * groundShare(map, x, z, "water");
  };

/** Tarmac, pavement and the plaza's tiles, with grass in the park. */
export function paintStreets(map: WorldMap): Paint {
  const grass = [color("#4f8a34"), color("#6aa443")];
  const kinds = [
    { kind: "road", light: color("#55595f"), dark: color("#474b51"), mix: (specks: number) => specks },
    { kind: "pavement", light: color("#c8c1b2"), dark: color("#aaa395"), mix: (specks: number) => specks * 0.6 },
    { kind: "plaza", light: color("#c7ae84"), dark: color("#9c8160"), mix: (specks: number, tile: number) => tile * 0.5 + specks * 0.3 },
  ] as const;
  const mud = color("#574a30");
  const pondBed = color("#2e4636");
  const beyond = [color("#5d6167"), color("#6c7077")];
  return (c, x, z) => {
    const patches = smoothNoise(x * 0.6, z * 0.6);
    const specks = smoothNoise(x * 2.7 + 9, z * 2.7);
    if (squareAt(map, x, z) < 0) {
      c.copy(beyond[0]).lerp(beyond[1], patches * 0.4);
      return;
    }
    c.copy(grass[0]).lerp(grass[1], patches * 0.75 + specks * 0.25);
    const tile = (Math.floor(x) + Math.floor(z)) % 2;
    for (const { kind, light, dark, mix } of kinds) {
      const share = groundShare(map, x, z, kind);
      if (share) c.lerp(light.clone().lerp(dark, mix(specks, tile)), Math.min(1, share * 1.6));
    }
    const inWater = groundShare(map, x, z, "water");
    if (inWater) c.lerp(inWater > 0.5 ? pondBed : mud, Math.min(1, inWater * 1.7));
  };
}

/** Dashes along the middle of every street, and zebra crossings. */
export function drawRoadLines({ width, depth }: WorldMap): InstancedMesh {
  const lines: Placed[] = [];
  const add = (x: number, z: number, size: [number, number, number], turn: number) => lines.push({ x, y: 0.008, z, size, turn, color: WHITE });
  const dash: [number, number, number] = [0.7, 0.012, 0.09];
  const stripe: [number, number, number] = [0.85, 0.012, 0.3];
  const crosses = (at: number, streets: typeof STREETS_EAST | typeof STREETS_SOUTH) => streets.some(([a, b]) => at > a - 1.4 && at < b + 2.4);
  for (const [z] of STREETS_EAST) for (let x = 2.5; x < width - 2; x += 1.6) if (!crosses(x, STREETS_SOUTH)) add(x, z + 1.5, dash, 0);
  for (const [x] of STREETS_SOUTH) for (let z = 2.5; z < depth - 2; z += 1.6) if (!crosses(z, STREETS_EAST)) add(x + 1.5, z, dash, Math.PI / 2);
  for (const [x0, x1] of STREETS_SOUTH)
    for (const [z0, z1] of STREETS_EAST)
      for (let i = 0; i < 5; i++) {
        const along = 0.3 + i * 0.6;
        for (const z of [z0 - 0.5, z1 + 1.5]) add(x0 + along, z, stripe, Math.PI / 2);
        for (const x of [x0 - 0.5, x1 + 1.5]) add(x, z0 + along, stripe, 0);
      }
  const mesh = many(new BoxGeometry(1, 1, 1), material("#f2efe4", { roughness: 0.6 }), lines);
  mesh.receiveShadow = true;
  return mesh;
}

const placed = (spots: readonly Spot[], height: Height, up = 0, dz = 0): Placed[] =>
  spots.map(({ x, z }) => ({ x, y: height(x, z) + up, z: z + dz, size: [1, 1, 1], color: WHITE }));

export function drawLamps(spots: readonly Spot[], height: Height): Group {
  const pole = new CylinderGeometry(0.045, 0.07, 2.3, 8).translate(0, 1.15, 0);
  const light = material("#fff3c4", { emissive: color("#ffd77a"), emissiveIntensity: 0.9 });
  return new Group().add(
    shadowed(many(pole, material("#2f3b36", { roughness: 0.5, metalness: 0.4 }), placed(spots, height))),
    many(new SphereGeometry(0.14, 10, 8), light, placed(spots, height, 2.35)),
  );
}

/** Traffic lights for those driving north and south. */
export function drawTrafficLights(spots: readonly Spot[], height: Height): { group: Group; animate(time: number): void } {
  const post = joined([
    tinted(new CylinderGeometry(0.05, 0.06, 2.2, 8).translate(0, 1.1, 0), color("#2f3b36")),
    tinted(new BoxGeometry(0.24, 0.7, 0.24).translate(0, 2.2, 0), color("#222a26")),
  ]);
  const group = new Group().add(shadowed(many(post, material("#ffffff", { vertexColors: true, roughness: 0.5 }), placed(spots, height))));
  const bulbs = (["stop", "slow", "go"] as const).map((signal, i) => {
    const css = ["#ff3b2a", "#ffc12a", "#3bdc5a"][i];
    const mat: MeshStandardMaterial = material(css, { emissive: color(css) });
    // One on the front and one on the back.
    const both = [0.13, -0.13].flatMap((dz) => placed(spots, height, 2.42 - i * 0.22, dz));
    group.add(many(new SphereGeometry(0.075, 10, 8), mat, both));
    return { signal, mat };
  });
  return {
    group,
    animate(time) {
      const now = signalAt(time, "z");
      for (const { signal, mat } of bulbs) mat.emissiveIntensity = signal === now ? 1.8 : 0.05;
    },
  };
}
