// Skyscrapers, and how what is in front of Leo fades.

import {
  BoxGeometry,
  BufferAttribute,
  type BufferGeometry,
  ConeGeometry,
  CylinderGeometry,
  Group,
  type Material,
  Mesh,
  MeshStandardMaterial,
  type Object3D,
  RepeatWrapping,
} from "three";
import type { Rng } from "../../rng";
import { hash } from "../rules/noise";
import type { Tower } from "../rules/places/city";
import { joined, tinted } from "./bake";
import { hides, type Block } from "./hiding";
import { color, painted, shadowed } from "./make";
import type { Frame } from "./types";

const WALLS = ["#8fa6bd", "#b7b0a6", "#9c6b55", "#d6d0c4", "#6f8faf", "#c9b79a"];
const ROOF = "#5b5f66";
/** Windows across and up in one picture of a wall. */
const WINDOWS = 4;
/** How far apart windows are, in squares. */
const WINDOW_WIDTH = 0.5;
const WINDOW_HEIGHT = 0.55;

/** A wall with rows of windows, some of them lit. */
export function windowWall(wall: string, lit: number, rng: Rng): MeshStandardMaterial {
  const map = painted(WINDOWS * 32, WINDOWS * 32, (g) => {
    g.fillStyle = wall;
    g.fillRect(0, 0, WINDOWS * 32, WINDOWS * 32);
    for (let i = 0; i < WINDOWS; i++)
      for (let j = 0; j < WINDOWS; j++) {
        g.fillStyle = rng() < lit ? "#ffe6a0" : "#2b3e55";
        g.fillRect(7 + i * 32, 6 + j * 32, 18, 22);
        g.fillStyle = "rgba(255,255,255,.15)";
        g.fillRect(7 + i * 32, 6 + j * 32, 18, 4);
      }
  });
  map.wrapS = map.wrapT = RepeatWrapping;
  return new MeshStandardMaterial({ map, vertexColors: true, roughness: 0.6, metalness: 0.1 });
}

/** A building in one shape, for a `windowWall` of the colour `wall`: windows
 *  that fit its sides, and a plain roof. */
export function towerShape({ x, z, width, depth, tall }: Block, wall: string, roof = ROOF, waterTank = false): BufferGeometry {
  // Colours multiply the wall's, so take it out of those that aren't wall.
  const over = (css: string) => {
    const c = color(css);
    const w = color(wall);
    return c.setRGB(c.r / w.r, c.g / w.g, c.b / w.b);
  };
  const box = tinted(new BoxGeometry(width - 0.12, tall, depth - 0.12), over(wall));
  const uv = box.attributes.uv as BufferAttribute;
  const colors = box.attributes.color as BufferAttribute;
  const roofColor = over(roof);
  // Four corners a side: right, left, top, bottom, front, back.
  for (let i = 0; i < 24; i++) {
    const side = Math.floor(i / 4);
    if (side === 2 || side === 3) {
      plain(uv, i);
      colors.setXYZ(i, roofColor.r, roofColor.g, roofColor.b);
      continue;
    }
    const across = Math.max(2, Math.round((side < 2 ? depth : width) / WINDOW_WIDTH));
    const up = Math.max(2, Math.round(tall / WINDOW_HEIGHT));
    uv.setXY(i, (uv.getX(i) * across) / WINDOWS, (uv.getY(i) * up) / WINDOWS);
  }
  box.translate(0, tall / 2, 0);
  const shapes: BufferGeometry[] = [box];
  if (waterTank) {
    const wood = over("#7a5532");
    const add = (shape: BufferGeometry, dx: number, y: number, dz: number) => {
      const at = shape.attributes.uv as BufferAttribute;
      for (let i = 0; i < at.count; i++) plain(at, i);
      shapes.push(tinted(shape.translate(width * 0.2 + dx, tall + y, dz), wood));
    };
    for (const dx of [-0.25, 0.25]) for (const dz of [-0.25, 0.25]) add(new CylinderGeometry(0.03, 0.03, 0.5, 5), dx, 0.25, dz);
    add(new CylinderGeometry(0.38, 0.38, 0.6, 12), 0, 0.8, 0);
    add(new ConeGeometry(0.42, 0.3, 12), 0, 1.25, 0);
  }
  return joined(shapes).translate(x + width / 2, 0, z + depth / 2);
}

/** A corner of the picture with no window. */
const plain = (uv: BufferAttribute, i: number) => uv.setXY(i, 0.01, 0.01);

/** Every ordinary building of the city, joined up by the kind of wall. Those
 *  in `near` can be in front of Leo: one that is comes out, to fade alone. */
export function drawTowers(near: readonly Tower[], far: readonly Tower[], rng: Rng): { group: Group; fade(frame: Frame): void } {
  const group = new Group();
  const fades: ((frame: Frame) => void)[] = [];
  WALLS.forEach((wall, kind) => {
    const material = windowWall(wall, 0.35, rng);
    const ofKind = (towers: readonly Tower[]) => towers.filter((t) => t.wall === kind);
    const alone = ofKind(near).map((tower) => {
      const tank = tower.tall > 4 && tower.width >= 3 && hash(tower.x, tower.z) < 0.45;
      const mesh = shadowed(new Mesh(towerShape(tower, wall, ROOF, tank), material));
      mesh.visible = false;
      return { tower, mesh };
    });
    const whole = joined([...alone.map(({ mesh }) => mesh.geometry.clone()), ...ofKind(far).map((t) => towerShape(t, wall))]);
    const index = whole.index!;
    group.add(shadowed(new Mesh(whole, material)), ...alone.map(({ mesh }) => mesh));
    let first = 0;
    for (const { tower, mesh } of alone) {
      const start = first;
      const count = mesh.geometry.index!.count;
      const own = Array.from({ length: count }, (_, i) => index.getX(start + i));
      first += count;
      fades.push(
        fading(mesh, tower, (solid) => {
          mesh.visible = !solid;
          // Triangles with all their corners in one place aren't drawn.
          for (let i = 0; i < count; i++) index.setX(start + i, solid ? own[i] : own[0]);
          index.needsUpdate = true;
        }),
      );
    }
  });
  return { group, fade: (frame) => fades.forEach((fade) => fade(frame)) };
}

export const wallColor = (wall: number): string => WALLS[wall];

/** How much of a building is left when it is in front of Leo. */
const FADED = 0.16;

/** Something that fades while its block hides Leo. It keeps its shared
 *  materials until then, and gets its own see-through ones once. `turned`
 *  hears when it stops being solid, and when it is again. */
export function fading(object: Object3D, block: Block, turned?: (solid: boolean) => void): (frame: Frame) => void {
  let left = 1;
  let parts: { mesh: Mesh; solid: Material; clear: Material; opacity: number }[] | undefined;
  return ({ state: { leo }, events, seconds, camera, height }) => {
    const wanted = hides(block, camera.position, { x: leo.x, y: height(leo.x, leo.z) + leo.height, z: leo.z }) ? FADED : 1;
    if (left === wanted) return;
    if (left === 1) turned?.(false);
    left += (wanted - left) * (events.some((e) => e.type === "arrived") ? 1 : Math.min(1, seconds * 6));
    if (Math.abs(wanted - left) < 0.01) left = wanted;
    if (!parts) {
      const found: Mesh[] = [];
      object.traverse((o) => {
        if (o instanceof Mesh) found.push(o);
      });
      parts = found.map((mesh) => {
        const solid = mesh.material as Material;
        const clear = solid.clone();
        clear.transparent = true;
        clear.depthWrite = false;
        return { mesh, solid, clear, opacity: solid.opacity };
      });
    }
    for (const { mesh, solid, clear, opacity } of parts) {
      clear.opacity = opacity * left;
      mesh.material = left === 1 ? solid : clear;
    }
    if (left === 1) turned?.(true);
  };
}
