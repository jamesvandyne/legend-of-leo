// Houses and shops seen from outside, for every place with streets.

import { ExtrudeGeometry, Group, Mesh, MeshStandardMaterial, PlaneGeometry, Shape, SphereGeometry, Vector2 } from "three";
import type { Bilingual } from "../../text";
import { strings3d } from "../../text/world3d";
import type { House } from "../rules/buildings";
import type { Height } from "./land";
import { color, signLines, signTexture } from "./make";
import { createPile, type Pile } from "./pile";

export interface HouseLook {
  /** Colours are CSS. */
  readonly wall: string;
  readonly roof: string;
  readonly roofHeight?: number;
  readonly chimney?: boolean;
  /** The cloth over a shop's front. */
  readonly awning?: string;
  readonly doormat?: string;
  readonly sign?: SignLook;
  /** A small board hangs from the awning to say it is shut. */
  readonly closed?: boolean;
}

export interface SignLook {
  readonly label: Bilingual;
  readonly background: string;
  readonly ink: string;
}

const DOOR = "#6b4226";
/** Walls lower than this have no room for a window over the door. */
const TALL = 1.9;

/** A sign's board, facing south. Its picture is 3.2 times as wide as high
 *  unless `height` says otherwise. */
export function drawSign({ label, background, ink }: SignLook, width: number, height = width / 3.2): Mesh {
  const map = signTexture(signLines(label), background, ink, 512, Math.round((512 * height) / width));
  return new Mesh(new PlaneGeometry(width, height), new MeshStandardMaterial({ map, roughness: 0.7 }));
}

/** Houses with everything on them, in three meshes and a sign each. */
export function drawHouses(houses: readonly (House & { readonly look: HouseLook })[], height: Height): Group {
  const group = new Group();
  const solid = createPile();
  const glass = createPile();
  for (const house of houses) {
    const { look } = house;
    const x = house.x + house.width / 2;
    const z = house.z + house.depth / 2;
    const y = height(x, z);
    // Everything is made as if the front looked south.
    const face = house.front === "south" ? 0 : Math.PI;
    drawHouse(solid.at(x, y, z, face), glass.at(x, y, z, face), house, look);
    const front = (house.depth - WALL_GAP) / 2 + 0.02;
    const hang = (sign: Mesh, up: number, out: number) => {
      sign.position.set(x + Math.sin(face) * (front + out), y + up, z + Math.cos(face) * (front + out));
      sign.rotation.y = face;
      group.add(sign);
    };
    // A shop's sign stands on its awning, clear of the roof, which would hide
    // it from the camera. Other signs are just over the door.
    if (look.sign && look.awning) hang(drawSign(look.sign, 1.7), 1.33, 0.5);
    else if (look.sign) hang(drawSign(look.sign, 1.3), 1.05, 0.03);
    if (look.closed) hang(drawSign({ label: strings3d.closed, background: "#f1e3c2", ink: "#4a2e14" }, 0.7, 0.34), 0.82, 0.7);
  }
  const windows = glass.mesh({ emissive: color("#1d3346"), roughness: 0.15, metalness: 0.3 });
  windows.castShadow = false;
  group.add(solid.mesh({ roughness: 0.85 }), windows);
  return group;
}

/** The walls are this much smaller than the squares a house stands on. */
const WALL_GAP = 0.25;

function drawHouse(solid: Pile, glass: Pile, house: House, look: HouseLook): void {
  const width = house.width - WALL_GAP;
  const depth = house.depth - WALL_GAP;
  const tall = house.height;
  const front = depth / 2 + 0.02;
  solid.box([width, tall, depth], look.wall, 0, tall / 2, 0);
  solid.add(gable(width + 0.4, look.roofHeight ?? 0.9, depth / 2 + 0.28), look.roof, 0, tall, 0);
  if (look.chimney) solid.box([0.24, 0.7, 0.24], "#8a6b5a", width * 0.28, tall + 0.45, -depth * 0.15);
  solid.box([0.46, 0.8, 0.06], DOOR, 0, 0.4, front);
  solid.add(new SphereGeometry(0.03, 6, 4), "#f4c542", 0.14, 0.42, front + 0.04);
  if (look.awning) solid.box([width * 0.8, 0.07, 0.7], look.awning, 0, 1.05, front + 0.34, { turn: [0.25, 0, 0] });
  if (look.doormat) solid.box([0.8, 0.02, 0.45], look.doormat, 0, 0.075, front + 0.35);

  const pane = (x: number, y: number, z: number) => {
    solid.box([0.46, 0.48, 0.03], "#ffffff", x, y, z);
    glass.box([0.36, 0.38, 0.05], "#4a6f8f", x, y, z);
  };
  const across = Math.max(1, Math.floor(width / 1.1));
  for (let i = 0; i < across; i++) {
    const x = -width / 2 + ((i + 0.5) * width) / across;
    if (Math.abs(x) < 0.45 && tall < TALL) continue;
    pane(x, tall * (tall > TALL ? 0.72 : 0.62), front);
    pane(x, tall * 0.62, -front);
  }
}

/** A roof with its ridge running east to west. */
function gable(width: number, height: number, half: number): ExtrudeGeometry {
  const end = new Shape([new Vector2(-half, 0), new Vector2(half, 0), new Vector2(0, height)]);
  const geometry = new ExtrudeGeometry(end, { depth: width, bevelEnabled: false });
  geometry.rotateY(Math.PI / 2);
  geometry.translate(-width / 2, 0, 0);
  return geometry;
}
