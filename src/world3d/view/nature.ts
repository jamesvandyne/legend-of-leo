// Pieces of the outdoors, for every place that has them: the ground, grass,
// trees, rocks, flowers, water and fireflies.

import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  type Color,
  ConeGeometry,
  CylinderGeometry,
  DodecahedronGeometry,
  IcosahedronGeometry,
  Mesh,
  MeshStandardMaterial,
  PlaneGeometry,
  Points,
  PointsMaterial,
  SphereGeometry,
} from "three";
import { pick, type Rng } from "../../rng";
import type { WorldMap } from "../rules";
import { groundShare, type Thing } from "../rules/map";
import { hash, smoothNoise } from "../rules/noise";
import { treesAround, type Height } from "./land";
import { color, many, material, roughen, shadowed, type Placed } from "./make";

/** How far the ground goes on past the edge of the map. */
const MARGIN = 8;
const FIREFLIES = 260;
const WHITE = "#ffffff";

/** The middle of every square with a thing on it. */
export function spotsOf(map: WorldMap, thing: Thing): { x: number; z: number; square: number }[] {
  return map.things.flatMap((t, square) =>
    t === thing ? [{ x: (square % map.width) + 0.5, z: Math.floor(square / map.width) + 0.5, square }] : [],
  );
}

/** Colours the ground at a spot: change `c`, which starts white. */
export type Paint = (c: Color, x: number, z: number) => void;

/** Grass with dirt paths and muddy banks. */
export function paintWoodland(map: WorldMap): Paint {
  const grass = [color("#3d7429"), color("#5f9438")];
  const path = [color("#9a7448"), color("#6e5034")];
  const mud = color("#574a30");
  const pondBed = color("#2e4636");
  return (c, x, z) => {
    const patches = smoothNoise(x * 0.6, z * 0.6);
    const specks = smoothNoise(x * 2.7 + 9, z * 2.7);
    c.copy(grass[0]).lerp(grass[1], patches * 0.75 + specks * 0.25);
    const onPath = groundShare(map, x, z, "path");
    if (onPath) c.lerp(path[0].clone().lerp(path[1], specks * 0.7), Math.min(1, onPath * 1.5));
    const inWater = groundShare(map, x, z, "water");
    if (inWater) c.lerp(inWater > 0.5 ? pondBed : mud, Math.min(1, inWater * 1.7));
    c.multiplyScalar(1 - treesAround(map, x, z) * 0.07);
  };
}

export function drawGround(map: WorldMap, height: Height, paint: Paint): Mesh {
  const width = map.width + MARGIN * 2;
  const depth = map.depth + MARGIN * 2;
  const geometry = new PlaneGeometry(width, depth, width * 2, depth * 2);
  geometry.rotateX(-Math.PI / 2);
  geometry.translate(map.width / 2, 0, map.depth / 2);
  const p = geometry.attributes.position;
  const colors = new Float32Array(p.count * 3);
  const c = color(WHITE);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = p.getZ(i);
    p.setY(i, height(x, z));
    paint(c.set(WHITE), x, z);
    c.toArray(colors, i * 3);
  }
  geometry.setAttribute("color", new BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  const mesh = new Mesh(geometry, new MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }));
  mesh.receiveShadow = true;
  return mesh;
}

/** Blades of grass, `perSquare` on each open square of grass. Set `wind.value`
 *  to the time to sway them. */
export function drawGrass(map: WorldMap, height: Height, rng: Rng, wind: { value: number }, perSquare: number): Mesh {
  const geometry = new ConeGeometry(0.045, 0.36, 3, 1);
  geometry.translate(0, 0.18, 0);
  const swaying = new MeshStandardMaterial({ roughness: 0.9 });
  // The graphics card bends each blade, more towards its tip.
  swaying.onBeforeCompile = (shader) => {
    shader.uniforms.uWind = wind;
    shader.vertexShader = `uniform float uWind;\n${shader.vertexShader.replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
vec4 root = instanceMatrix * vec4(0., 0., 0., 1.);
transformed.x += sin(uWind * 1.7 + root.x * .7 + root.z * .45) * position.y * .32;
transformed.z += cos(uWind * 1.2 + root.x * .35) * position.y * .18;`,
    )}`;
  };
  const dark = color("#33661f");
  const light = color("#7fb34a");
  const blades: Placed[] = [];
  map.ground.forEach((ground, square) => {
    const thing = map.things[square];
    if (ground !== "grass" || (thing !== null && thing !== "bush" && thing !== "flowers")) return;
    const count = thing === "bush" ? 3 : perSquare;
    for (let i = 0; i < count; i++) {
      const x = (square % map.width) + rng();
      const z = Math.floor(square / map.width) + rng();
      blades.push({
        x,
        y: height(x, z) - 0.02,
        z,
        size: [1, 0.55 + rng() * 0.9, 1],
        turn: rng() * 6.28,
        color: dark.clone().lerp(light, rng() * 0.7 + smoothNoise(x * 0.5, z * 0.5) * 0.3),
      });
    }
  });
  const mesh = many(geometry, swaying, blades);
  mesh.receiveShadow = true;
  return mesh;
}

/** The balls of leaves on a tree: how far across, up and back each is, and
 *  how wide and high. */
const LEAVES = [
  [0, 1.75, 0, 0.95, 0.78],
  [-0.38, 2.15, 0.12, 0.62, 0.6],
  [0.32, 2.4, -0.18, 0.5, 0.48],
] as const;
/** The layers of a pine: how high up and how big. */
const PINE_LAYERS = [
  [0.9, 1],
  [1.55, 0.78],
  [2.1, 0.56],
] as const;

/** The map's trees, and more past its edge: `outside` is how many of the
 *  squares there have one, and `pine` how many trees are pines, from 0 to 1. */
export function drawTrees(map: WorldMap, height: Height, rng: Rng, share: { outside: number; pine: number }): Mesh[] {
  const barks = ["#5a3b24", "#6b4a2e", "#4c3220"].map(color);
  const greens = ["#2f6b2a", "#3d7f30", "#4b8d37", "#2b5f2d"].map(color);
  const pineGreens = ["#20503a", "#2a5e3d", "#1d4733"].map(color);
  const sunlit = color("#8fc05a");
  const trunks: Placed[] = [];
  const leaves: Placed[] = [];
  const pines: Placed[] = [];
  const plant = (squareX: number, squareZ: number) => {
    const x = squareX + 0.5 + (rng() - 0.5) * 0.35;
    const z = squareZ + 0.5 + (rng() - 0.5) * 0.35;
    const y = height(x, z);
    const s = 0.85 + rng() * 0.45;
    const turn = rng() * 6.28;
    const pine = rng() < share.pine;
    trunks.push({ x, y: y - 0.05, z, size: [s, pine ? s * 0.8 : s, s], turn, color: pick(rng, barks) });
    if (pine) {
      const green = pick(rng, pineGreens);
      PINE_LAYERS.forEach(([up, size], i) => {
        const w = size * s;
        pines.push({ x, y: y + up * s, z, size: [w, w, w], turn: turn + i, color: green.clone().lerp(sunlit, i * 0.06) });
      });
      return;
    }
    const green = pick(rng, greens);
    LEAVES.forEach(([across, up, back, wide, high], i) => {
      const cos = Math.cos(turn);
      const sin = Math.sin(turn);
      leaves.push({
        x: x + (across * cos + back * sin) * s,
        y: y + up * s,
        z: z + (back * cos - across * sin) * s,
        size: [wide * s, high * s, wide * s],
        turn: turn + i,
        color: green.clone().lerp(sunlit, i * 0.12 + rng() * 0.08),
      });
    });
  };
  for (const { square } of spotsOf(map, "tree")) plant(square % map.width, Math.floor(square / map.width));
  for (let z = -MARGIN; z < map.depth + MARGIN; z++)
    for (let x = -MARGIN; x < map.width + MARGIN; x++) {
      const onMap = x >= 0 && z >= 0 && x < map.width && z < map.depth;
      if (!onMap && hash(x + 99, z + 7) < share.outside) plant(x, z);
    }
  const trunk = new CylinderGeometry(0.1, 0.17, 1.4, 7);
  trunk.translate(0, 0.7, 0);
  const cone = roughen(new ConeGeometry(0.85, 1.3, 10, 2), 0.12, "hard");
  cone.translate(0, 0.65, 0);
  return [
    shadowed(many(trunk, material(WHITE, { roughness: 0.95 }), trunks)),
    shadowed(many(roughen(new IcosahedronGeometry(1, 2), 0.32, "soft"), material(WHITE, { roughness: 0.85 }), leaves)),
    shadowed(many(cone, material(WHITE, { roughness: 0.9 }), pines)),
  ];
}

/** The map's rocks and flowers. Bushes can be cut, so they are in bushes.ts. */
export function drawSmallThings(map: WorldMap, height: Height, rng: Rng): Mesh[] {
  const darkStone = color("#7a8086");
  const lightStone = color("#a3a8a6");
  const rocks = spotsOf(map, "rock").map(({ x, z }): Placed => {
    const s = 0.8 + rng() * 0.5;
    return {
      x,
      y: height(x, z) + 0.08,
      z,
      size: [s, s * 0.7, s],
      turn: rng() * 6,
      color: darkStone.clone().lerp(lightStone, rng()),
    };
  });
  const petals = ["#fff3a6", "#ff8fb1", "#ffffff", "#b9a6ff"].map(color);
  const flowers = spotsOf(map, "flowers").flatMap(({ x, z }) => {
    const petal = pick(rng, petals);
    return [0, 1, 2].map((): Placed => {
      const fx = x + (rng() - 0.5) * 0.7;
      const fz = z + (rng() - 0.5) * 0.7;
      return { x: fx, y: height(fx, fz) + 0.2 + rng() * 0.08, z: fz, size: [1, 0.7, 1], color: petal };
    });
  });
  return [
    shadowed(many(roughen(new DodecahedronGeometry(0.38, 1), 0.38, "hard"), material(WHITE, { roughness: 0.9 }), rocks)),
    many(new SphereGeometry(0.055, 6, 4), material(WHITE, { roughness: 0.6 }), flowers),
  ];
}

interface WaterLook {
  readonly css?: string;
  readonly opacity?: number;
  /** Where it is, by its middle, if not everywhere. */
  readonly area?: { readonly x: number; readonly z: number; readonly width: number; readonly depth: number };
}

/** One sheet of water under the whole map, seen only where the ground dips. */
export function drawWater(map: WorldMap, look: WaterLook = {}): { mesh: Mesh; animate(seconds: number): void } {
  const { css = "#2d6d8f", opacity = 0.8, area = { x: map.width / 2, z: map.depth / 2, width: map.width, depth: map.depth } } = look;
  const geometry = new PlaneGeometry(area.width, area.depth, Math.round(area.width), Math.round(area.depth));
  geometry.rotateX(-Math.PI / 2);
  geometry.translate(area.x, -0.17, area.z);
  const mesh = new Mesh(
    geometry,
    material(css, { roughness: 0.06, metalness: 0.25, transparent: true, opacity }),
  );
  mesh.receiveShadow = true;
  const p = geometry.attributes.position as BufferAttribute;
  return {
    mesh,
    animate(seconds) {
      for (let i = 0; i < p.count; i++)
        p.setY(i, -0.17 + (Math.sin(p.getX(i) * 1.4 + seconds * 1.6) + Math.cos(p.getZ(i) * 1.7 + seconds * 1.2)) * 0.025);
      p.needsUpdate = true;
      geometry.computeVertexNormals();
    },
  };
}

export function drawFireflies(map: WorldMap, rng: Rng): { points: Points; animate(seconds: number): void } {
  const homes = Array.from({ length: FIREFLIES }, () => [rng() * map.width, 0.4 + rng() * 1.8, rng() * map.depth]);
  const geometry = new BufferGeometry();
  const p = new BufferAttribute(new Float32Array(FIREFLIES * 3), 3);
  geometry.setAttribute("position", p);
  const points = new Points(
    geometry,
    new PointsMaterial({ color: color("#eaff8c"), size: 0.1, transparent: true, opacity: 0.9, blending: AdditiveBlending, depthWrite: false }),
  );
  points.frustumCulled = false;
  const animate = (seconds: number) => {
    homes.forEach(([x, y, z], i) =>
      p.setXYZ(
        i,
        x + Math.sin(seconds * 0.6 + i) * 0.6,
        y + Math.sin(seconds * 1.3 + i * 2) * 0.25,
        z + Math.cos(seconds * 0.5 + i) * 0.6,
      ),
    );
    p.needsUpdate = true;
  };
  animate(0);
  return { points, animate };
}
