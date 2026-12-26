// The inside of a building: floor, walls and a doormat. Each room adds its
// own furniture to the group.

import { Group, Mesh, MeshStandardMaterial, PlaneGeometry, PointLight, RepeatWrapping, type Texture } from "three";
import { toPlain, type Bilingual } from "../../../text";
import type { Place } from "../../rules";
import { ROOM_BACK, ROOM_LEFT, ROOM_WIDTH } from "../../rules/places/room";
import { box, color, material, painted, signTexture } from "../make";
import type { PlaceView } from "../types";

export interface RoomLook {
  /** A colour or a pattern for each. */
  readonly backWall: string | Texture;
  readonly sideWalls: string | Texture;
  readonly floor?: Texture;
  readonly doormat?: string;
  readonly lamp?: { readonly color: string; readonly brightness: number };
  /** How high the walls are, if not as high as usual. */
  readonly tall?: number;
  /** The dark around the room. */
  readonly haze?: string;
}

const WALL_HEIGHT = 2.7;
/** For kanji painted in a room. */
export const KANJI_FONT = '"Hiragino Maru Gothic ProN","Noto Sans JP",system-ui,sans-serif';

/** Wooden boards, in four shades. */
export function planks(shades: readonly string[] = ["#b07c4f", "#a8744a", "#b8855a", "#9f6d44"]): Texture {
  const texture = painted(256, 256, (g) => {
    for (let i = 0; i < 8; i++) {
      g.fillStyle = shades[i % 4];
      g.fillRect(0, i * 32, 256, 32);
      g.fillStyle = "rgba(60,35,15,.5)";
      g.fillRect(0, i * 32, 256, 2);
      g.fillRect((i * 97) % 256, i * 32, 2, 32);
    }
  });
  return tiled(texture, 3, 2.25);
}

/** Repeat a pattern across a surface. */
export function tiled<X extends Texture>(texture: X, across: number, down: number): X {
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.repeat.set(across, down);
  return texture;
}

const surface = (look: string | Texture) =>
  typeof look === "string" ? material(look, { roughness: 0.95 }) : new MeshStandardMaterial({ map: look, roughness: 0.9 });

/** A flat picture or mat lying on the floor, just above it. */
export function onFloor(group: Group, width: number, depth: number, mat: MeshStandardMaterial, x: number, z: number, y = 0.01): Mesh {
  const mesh = new Mesh(new PlaneGeometry(width, depth), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, y, z);
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

/** A picture hung on the back wall, by its middle. */
export function hangPicture(group: Group, map: Texture, width: number, height: number, x: number, y: number, z = ROOM_BACK + 0.03): void {
  const mesh = new Mesh(new PlaneGeometry(width, height), new MeshStandardMaterial({ map, roughness: 0.9 }));
  mesh.position.set(x, y, z);
  group.add(mesh);
}

/** A room's own name, high on the back wall, in both languages on one line. */
export function hangSign(group: Group, { en, ja }: Bilingual, background: string, ink: string, width: number): void {
  const height = 0.5;
  const map = signTexture([`${toPlain(ja)}  ${toPlain(en)}`], background, ink, 768, Math.round((768 * height) / width));
  hangPicture(group, map, width, height, ROOM_LEFT + ROOM_WIDTH / 2, WALL_HEIGHT - 0.3);
}

export function drawRoom({ map }: Place, look: RoomLook): PlaceView {
  const group = new Group();
  const wide = map.width - 2;
  const deep = map.depth - 2;
  const tall = look.tall ?? WALL_HEIGHT;
  const middleX = ROOM_LEFT + wide / 2;
  const middleZ = ROOM_BACK + deep / 2;
  const right = ROOM_LEFT + wide;
  const front = ROOM_BACK + deep + 0.1;
  const sides = surface(look.sideWalls);
  onFloor(group, 120, 120, material("#120e0b", { roughness: 1 }), middleX, middleZ, -0.02);
  onFloor(group, wide, deep, new MeshStandardMaterial({ map: look.floor ?? planks(), roughness: 0.7 }), middleX, middleZ, 0);
  box(group, [wide + 0.4, tall, 0.2], surface(look.backWall), middleX, tall / 2, ROOM_BACK - 0.1);
  for (const x of [ROOM_LEFT - 0.1, right + 0.1]) box(group, [0.2, tall, deep + 0.4], sides, x, tall / 2, middleZ);
  // The front wall is low, so the camera sees over it, with a gap to leave by.
  const beside = wide / 2 - 0.9;
  for (const x of [ROOM_LEFT + beside / 2, right - beside / 2]) box(group, [beside, 0.5, 0.2], sides, x, 0.25, front);
  onFloor(group, 1.6, 0.7, material(look.doormat ?? "#5a3a24", { roughness: 1 }), middleX, front - 0.5);
  const { color: glow, brightness } = look.lamp ?? { color: "#ffd89a", brightness: 0.7 };
  const lamp = new PointLight(color(glow), brightness, 14, 2);
  lamp.position.set(middleX, 2.4, middleZ);
  group.add(lamp);
  return { group, height: () => 0, haze: look.haze ?? "#14100c" };
}
