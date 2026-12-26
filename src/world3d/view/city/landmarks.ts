// What stands in the city besides its buildings: the hotel's front, the
// arcade's front, the big statue, the hot dog cart and the benches.

import {
  BoxGeometry,
  type CanvasTexture,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  IcosahedronGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  SphereGeometry,
} from "three";
import { toPlain } from "../../../text";
import { strings3d } from "../../../text/world3d";
import type { Rng } from "../../../rng";
import type { Spot } from "../../rules";
import { ARCADE_SIGN, HOT_DOG_CART, HOTEL_DOOR, HOTEL_PLANTS, STATUE, type Tower } from "../../rules/places/city";
import { bake } from "../bake";
import type { Height } from "../land";
import { box, color, material, painted, part, roughen, shadowed, signLines, signTexture } from "../make";
import { towerShape, wallColor, windowWall } from "../skyline";

const words = strings3d.city;

/** A flat picture that faces south. */
function picture(group: Group, width: number, height: number, mat: MeshStandardMaterial | MeshBasicMaterial, x: number, y: number, z: number): Mesh {
  const mesh = new Mesh(new PlaneGeometry(width, height), mat);
  mesh.position.set(x, y, z);
  group.add(mesh);
  return mesh;
}

/** Glowing letters on black. */
export function neonTexture(lines: readonly string[], css: string, width = 512, height = 128): CanvasTexture {
  return painted(width, height, (g) => {
    g.fillStyle = "#0b0614";
    g.fillRect(0, 0, width, height);
    g.textAlign = "center";
    g.textBaseline = "middle";
    const row = (height * 0.9) / lines.length;
    lines.forEach((line, i) => {
      let size = Math.round(row * 0.78);
      do g.font = `bold ${size}px ui-monospace,Menlo,"Hiragino Maru Gothic ProN",monospace`;
      while (g.measureText(line).width > width * 0.9 && --size > 12);
      const y = height * 0.05 + row * (i + 0.5) + 2;
      g.shadowColor = g.fillStyle = css;
      g.shadowBlur = 18;
      for (let k = 0; k < 3; k++) g.fillText(line, width / 2, y);
      g.shadowBlur = 0;
      g.fillStyle = "rgba(255,255,255,.6)";
      g.fillText(line, width / 2, y);
    });
  });
}

/** The Grand Hotel, with its spinning door and its flags. */
export function drawHotel(tower: Tower, height: Height, rng: Rng): { group: Group; animate(time: number): void } {
  const wall = "#e3d3b4";
  const front = tower.z + tower.depth;
  const { x } = HOTEL_DOOR;
  const still = new Group();
  still.add(shadowed(new Mesh(towerShape(tower, wall, "#7a2f2a"), windowWall(wall, 0.6, rng))));
  const red = material("#a8232a", { roughness: 0.7 });
  const brass = material("#d4a64a", { metalness: 0.8, roughness: 0.3 });
  const sign = signTexture([toPlain(words.hotelSign.en), toPlain(words.hotelSign.ja)], "#3a1f1a", "#f4c542", 768, 170);
  picture(still, 4.2, 0.93, new MeshStandardMaterial({ map: sign, emissive: color("#3a2a10"), roughness: 0.5 }), x, 2.75, front + 0.03);
  // The canopy over the door, and the carpet under it.
  box(still, [2.6, 0.14, 1.35], red, x, 1.65, front + 0.67);
  for (const side of [-1.15, 1.15]) part(still, new CylinderGeometry(0.04, 0.04, 1.6, 8), brass, x + side, 0.8, front + 1.25);
  const carpet = part(still, new PlaneGeometry(1.3, 2).rotateX(-Math.PI / 2), red, x, height(x, front + 1) + 0.02, front + 1);
  carpet.castShadow = false;
  const pot = material("#5a4632");
  const leaves = material("#2f6b2a");
  for (const plant of HOTEL_PLANTS) {
    box(still, [0.5, 0.4, 0.5], pot, plant.x, 0.25, plant.z);
    const bush = part(still, roughen(new IcosahedronGeometry(0.45, 1), 0.4, "soft"), leaves, plant.x, 0.63, plant.z);
    bush.scale.setScalar(0.6);
  }
  const poles = [0, 1, 2].map((i) => tower.x + 1.2 + (i * (tower.width - 2.4)) / 2);
  const steel = material("#cccccc", { metalness: 0.6 });
  for (const at of poles) part(still, new CylinderGeometry(0.04, 0.04, 1.6, 6), steel, at, tower.tall + 0.8, front - 0.4);

  const group = new Group().add(bake(still));
  const flags = poles.map((at, i) => {
    const cloth = material(["#d9534f", "#3f6fb5", "#f4c542"][i], { side: DoubleSide, roughness: 0.9 });
    const flag = new Mesh(new PlaneGeometry(0.7, 0.42).translate(0.35, 0, 0), cloth);
    flag.position.set(at, tower.tall + 1.4, front - 0.4);
    group.add(flag);
    return flag;
  });
  // The spinning door: a round glass front with four panels turning in it.
  const glass = new MeshStandardMaterial({ color: color("#bfe3f5"), transparent: true, opacity: 0.35, side: DoubleSide, roughness: 0.05 });
  const drum = new Mesh(new CylinderGeometry(0.55, 0.55, 1.35, 20, 1, true, 0, Math.PI), glass);
  drum.position.set(x, 0.68, front + 0.02);
  drum.rotation.y = -Math.PI / 2;
  const spin = new Group();
  const pane = new MeshStandardMaterial({ color: color("#d8eef8"), transparent: true, opacity: 0.5, roughness: 0.05 });
  for (const turn of [0, Math.PI / 2]) box(spin, [1.05, 1.25, 0.04], pane, 0, 0, 0).rotation.y = turn;
  bake(spin).children[0].castShadow = false;
  spin.position.copy(drum.position);
  group.add(drum, spin);
  return {
    group,
    animate(time) {
      spin.rotation.y = time * 0.8;
      flags.forEach((flag, i) => {
        flag.rotation.y = Math.sin(time * 3 + i) * 0.35;
        flag.rotation.x = Math.sin(time * 5 + i) * 0.05;
      });
    },
  };
}

/** The arcade from outside. Its inside isn't built yet, so a sign on the
 *  door says it is closed: take `closed` out when it opens. */
export function drawArcadeFront(tower: Tower, rng: Rng): Group {
  const group = new Group();
  const x = tower.x + tower.width / 2;
  const z = tower.z + tower.depth - 0.04;
  const wall = wallColor(tower.wall);
  group.add(shadowed(new Mesh(towerShape(tower, wall), windowWall(wall, 0.35, rng))));
  picture(group, 0.9, 1.3, new MeshStandardMaterial({ color: color("#1a1030"), emissive: color("#3a1a6a"), emissiveIntensity: 0.8 }), x, 0.72, z);
  const neon = (lines: string[], css: string, width: number, height: number) =>
    new MeshBasicMaterial({ map: neonTexture(lines, css, width, height) });
  picture(group, 3.2, 0.9, neon([toPlain(words.arcadeSign.en), toPlain(words.arcadeSign.ja)], "#ff3fa4", 512, 144), x, 2.12, z + 0.01);
  for (const [css, y] of [["#3fe0ff", 1.52], ["#7cff5a", 2.74]] as const)
    picture(group, tower.width - 0.3, 0.06, new MeshBasicMaterial({ color: color(css) }), x, y, z + 0.01);
  const closed = signTexture(signLines(words.closed), "#f1e3c2", "#4a2e14", 256, 128);
  picture(group, 0.7, 0.35, new MeshStandardMaterial({ map: closed, roughness: 0.8 }), x, 0.85, z + 0.02);
  return group;
}

/** A neon sign by the hotel that points down the street to the arcade. */
export function drawArcadeSign(height: Height): Group {
  const { x, z } = ARCADE_SIGN;
  const group = new Group();
  group.position.set(x, height(x, z), z);
  part(group, new CylinderGeometry(0.05, 0.05, 1.6, 8), material("#2f3b36", { metalness: 0.4 }), 0, 0.8, 0);
  const lines = [`${toPlain(words.arcadeSign.en)} ↓`, toPlain(words.arcadeSign.ja)];
  picture(group, 1.5, 0.55, new MeshBasicMaterial({ map: neonTexture(lines, "#ff3fa4", 512, 188), side: DoubleSide }), 0, 1.55, 0.06);
  return group;
}

/** A huge green lady with a crown of rays, holding up a lamp and a book. */
export function drawStatue(height: Height): { group: Group; animate(time: number): void } {
  const group = new Group();
  group.position.set(STATUE.x, height(STATUE.x, STATUE.z), STATUE.z);
  const still = new Group();
  const stone = material("#bdb29d", { roughness: 0.85 });
  const copper = material("#5fa58c", { roughness: 0.55, metalness: 0.25 });
  box(still, [3, 0.5, 3], stone, 0, 0.25, 0);
  box(still, [2.1, 1.7, 2.1], stone, 0, 1.35, 0);
  box(still, [2.5, 0.25, 2.5], stone, 0, 2.3, 0);
  picture(still, 1.5, 0.47, new MeshStandardMaterial({ map: signTexture(signLines(words.statue), "#8a8170", "#fff6dc"), roughness: 0.8 }), 0, 1.4, 1.06);

  const lady = new Group();
  lady.position.y = 2.42;
  still.add(lady);
  part(lady, new CylinderGeometry(0.34, 0.72, 2.3, 14), copper, 0, 1.15, 0);
  part(lady, new CylinderGeometry(0.3, 0.36, 0.75, 12), copper, 0, 2.55, 0);
  part(lady, new CylinderGeometry(0.1, 0.12, 0.18, 10), copper, 0, 3, 0);
  part(lady, new SphereGeometry(0.25, 16, 12), copper, 0, 3.25, 0);
  for (let i = 0; i < 7; i++) {
    const a = -1.2 + i * 0.4;
    const ray = part(lady, new ConeGeometry(0.05, 0.34, 6), copper, Math.sin(a) * 0.24, 3.45, Math.cos(a) * 0.24);
    ray.rotation.set(Math.cos(a) * 0.7, 0, -Math.sin(a) * 0.7);
  }
  part(lady, new BoxGeometry(0.32, 0.5, 0.08), copper, -0.38, 2.4, 0.2).rotation.set(-0.3, 0, 0.25);
  const arm = new Group();
  arm.position.set(0.3, 2.8, 0);
  arm.rotation.z = -0.22;
  lady.add(arm);
  part(arm, new CylinderGeometry(0.08, 0.1, 1.1, 10), copper, 0, 0.55, 0);
  part(arm, new CylinderGeometry(0.09, 0.06, 0.35, 10), copper, 0, 1.25, 0);
  part(arm, new CylinderGeometry(0.16, 0.09, 0.14, 12), copper, 0, 1.47, 0);

  const flame = new Mesh(new ConeGeometry(0.13, 0.36, 10), material("#ffd36a", { emissive: color("#ffb020"), emissiveIntensity: 1.6 }));
  // At the end of the tilted arm.
  flame.position.set(0.3 + Math.sin(0.22) * 1.72, 5.22 + Math.cos(0.22) * 1.72, 0);
  flame.rotation.z = -0.22;
  group.add(bake(still), flame);
  return {
    group,
    animate: (time) => void flame.scale.set(1 + Math.sin(time * 13) * 0.08, 1 + Math.sin(time * 17) * 0.15, 1 + Math.sin(time * 11) * 0.08),
  };
}

export function drawHotDogCart(height: Height): Group {
  const { x, z } = HOT_DOG_CART;
  const group = new Group();
  const iron = material("#2f3b36", { roughness: 0.5 });
  const rubber = material("#222222");
  box(group, [1.1, 0.55, 0.55], material("#c9ced3", { metalness: 0.6, roughness: 0.3 }), 0, 0.55, 0);
  for (const wx of [-0.38, 0.38])
    for (const wz of [-0.3, 0.3]) part(group, new CylinderGeometry(0.14, 0.14, 0.06, 12), rubber, wx, 0.14, wz).rotation.x = Math.PI / 2;
  part(group, new CylinderGeometry(0.025, 0.025, 1.1, 6), iron, 0.3, 1.3, 0);
  part(group, new ConeGeometry(0.75, 0.3, 8, 1, true), material("#e74c3c", { side: DoubleSide }), 0.3, 1.85, 0);
  const yellow = material("#f4c542", { side: DoubleSide });
  for (let i = 0; i < 4; i++) part(group, new ConeGeometry(0.76, 0.31, 8, 1, true, (i * Math.PI) / 2, Math.PI / 4), yellow, 0.3, 1.85, 0);
  const label = signTexture(signLines(words.hotDogs), "#ffffff", "#c0392b", 512, 200);
  picture(group, 1, 0.39, new MeshStandardMaterial({ map: label, roughness: 0.7 }), 0, 0.58, 0.29);
  bake(group);
  group.position.set(x, height(x, z), z);
  return group;
}

export function drawBenches(spots: readonly Spot[], height: Height): Group {
  const group = new Group();
  const wood = material("#8a5a34", { roughness: 0.85 });
  const iron = material("#2f3b36", { roughness: 0.5 });
  for (const { x, z } of spots) {
    const y = height(x, z);
    box(group, [0.9, 0.06, 0.32], wood, x, y + 0.36, z);
    box(group, [0.9, 0.24, 0.05], wood, x, y + 0.55, z - 0.15);
    for (const side of [-0.4, 0.4]) box(group, [0.05, 0.36, 0.3], iron, x + side, y + 0.18, z);
  }
  return bake(group);
}
