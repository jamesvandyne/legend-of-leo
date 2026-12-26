// Inside the Grand Hotel: the lobby with its stairs and lift, and Room 7.

import {
  CircleGeometry,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  IcosahedronGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  RingGeometry,
  SphereGeometry,
  type Texture,
  TorusGeometry,
} from "three";
import { toPlain } from "../../../text";
import { strings3d } from "../../../text/world3d";
import type { Place, Spot } from "../../rules";
import { seededRng } from "../../rules/noise";
import { LOBBY_LIFT, STAIRS_TOP, SUITE_LIFT } from "../../rules/places/hotel";
import { bake } from "../bake";
import { box, color, material, painted, part, roughen, signLines, signTexture } from "../make";
import type { Frame, PlaceView } from "../types";
import { drawRoom, onFloor, tiled } from "./room";

const words = strings3d.hotel;

const STEPS = 8;
/** How high the landing at the top of the stairs is. */
const LANDING = 2.6;
/** The stairs go up from z = 10 to the landing at z = 2. */
const STAIRS_FOOT = 10;
const LANDING_FRONT = STAIRS_FOOT - STEPS;
const STAIRS_LEFT = 13;
const STAIRS_WIDTH = 3;

/** How high the lobby's floor is: flat, but for the stairs. */
export function lobbyHeight(x: number, z: number): number {
  if (x < STAIRS_LEFT || x >= STAIRS_LEFT + STAIRS_WIDTH || z < 1 || z >= STAIRS_FOOT) return 0;
  return Math.min(1, (STAIRS_FOOT - z) / STEPS) * LANDING;
}

export function drawLobby(place: Place): PlaceView {
  const view = drawRoom(place, {
    backWall: "#efe3c8",
    sideWalls: "#efe3c8",
    floor: marble(),
    doormat: "#7a1d24",
    lamp: { color: "#ffdca0", brightness: 0.8 },
    tall: 4.8,
  });
  const still = new Group();
  const wine = material("#7a2f2a", { roughness: 0.7 });
  const gold = material("#d4a64a", { metalness: 0.8, roughness: 0.3 });
  const wood = material("#4a2c1a", { roughness: 0.6 });
  const stone = material("#ece6da", { roughness: 0.3 });
  const red = material("#a8232a", { roughness: 0.8 });
  const velvet = material("#8a1c24", { roughness: 0.95 });

  box(still, [16, 1, 0.05], wine, 9, 0.5, 1.03);
  for (const x of [1.03, 16.97]) box(still, [0.05, 1, 12], wine, x, 0.5, 7);
  for (const x of [2.5, 7, 11]) {
    part(still, new CylinderGeometry(0.22, 0.26, 4.6, 16), stone, x, 2.3, 1.35);
    for (const y of [0.1, 4.5]) box(still, [0.6, 0.2, 0.6], gold, x, y, 1.35);
  }
  // The city, in a gold frame.
  box(still, [2.4, 1.5, 0.05], gold, 9, 2.6, 1.02);
  const cityView = part(still, new PlaneGeometry(2.2, 1.3), new MeshStandardMaterial({ map: skyline(), roughness: 0.8 }), 9, 2.6, 1.06);
  cityView.castShadow = false;
  onFloor(still, 1.6, 7.2, red, 9, 8.6);

  // The reception desk, with its bell.
  box(still, [3, 1.1, 0.8], wood, 3.5, 0.55, 4.5);
  box(still, [3.2, 0.08, 1], stone, 3.5, 1.14, 4.5);
  part(still, new SphereGeometry(0.08, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), gold, 4.4, 1.18, 4.4);
  sign(still, 1.6, 0.5, signTexture(signLines(words.reception), "#4a2c1a", "#f4c542"), 3.5, 0.62, 4.91);

  // A sofa and a table on a round rug.
  box(still, [3, 0.45, 0.9], velvet, 7.5, 0.23, 5.5);
  box(still, [3, 0.6, 0.22], velvet, 7.5, 0.6, 5.1);
  for (const x of [6.1, 8.9]) box(still, [0.22, 0.6, 0.9], velvet, x, 0.45, 5.5);
  box(still, [1.1, 0.08, 0.6], wood, 7.5, 0.42, 6.55);
  for (const x of [7.05, 7.95]) for (const z of [6.33, 6.77]) box(still, [0.05, 0.38, 0.05], wood, x, 0.19, z);
  onFloor(still, 1, 1, material("#7a1d24", { roughness: 1 }), 7.5, 7, 0.013).geometry = new CircleGeometry(2, 40);
  onFloor(still, 1, 1, material("#d4a64a", { roughness: 1 }), 7.5, 7, 0.016).geometry = new RingGeometry(1.5, 1.7, 40);
  const leaves = material("#2f7a30");
  for (const x of [1.5, 16.5]) {
    part(still, new CylinderGeometry(0.3, 0.22, 0.6, 14), gold, x, 0.3, 12.5);
    part(still, roughen(new IcosahedronGeometry(0.5, 2), 0.4, "soft"), leaves, x, 1.05, 12.5).scale.y = 1.4;
  }

  // The stairs, with a carpet up the middle and a rail along the open side.
  const middle = STAIRS_LEFT + STAIRS_WIDTH / 2;
  const step = (top: number, z: number) => {
    box(still, [STAIRS_WIDTH, top, 1], stone, middle, top / 2, z);
    box(still, [1.5, 0.02, 1.02], red, middle, top + 0.01, z + 0.01);
  };
  for (let i = 0; i < STEPS; i++) step(((i + 1) * LANDING) / STEPS, STAIRS_FOOT - 0.5 - i);
  step(LANDING, LANDING_FRONT - 0.5);
  for (let z = LANDING_FRONT; z <= STAIRS_FOOT; z++)
    part(still, new CylinderGeometry(0.03, 0.03, 0.9, 6), gold, 12.95, lobbyHeight(STAIRS_LEFT, Math.min(9.99, z)) + 0.45, z);
  const rail = part(still, new CylinderGeometry(0.04, 0.04, Math.hypot(STEPS, LANDING), 8), gold, 12.95, LANDING / 2 + 0.9, 6);
  rail.rotation.x = -Math.atan2(STEPS, LANDING);
  // The door to Room 7.
  box(still, [1.3, 2.05, 0.04], gold, STAIRS_TOP.x, LANDING + 1, 1.01);
  box(still, [1.1, 1.9, 0.06], wood, STAIRS_TOP.x, LANDING + 0.95, 1.02);
  sign(still, 0.44, 0.28, signTexture(["7"], "#d4a64a", "#3a1f1a", 128, 80), STAIRS_TOP.x, LANDING + 1.5, 1.06);

  // The chandelier.
  const ring = part(still, new TorusGeometry(0.8, 0.04, 8, 32), gold, 7.5, 4.1, 7);
  ring.rotation.x = Math.PI / 2;
  const candle = material("#fff6d8", { emissive: color("#ffd98a"), emissiveIntensity: 1.4 });
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    part(still, new SphereGeometry(0.09, 10, 8), candle, 7.5 + Math.cos(a) * 0.8, 4.2, 7 + Math.sin(a) * 0.8);
  }

  const lift = drawLift(still, LOBBY_LIFT);
  view.group.add(bake(still), lift.group);
  return { ...view, height: lobbyHeight, animate: lift.animate };
}

export function drawSuite(place: Place): PlaceView {
  const view = drawRoom(place, { backWall: "#ece3d2", sideWalls: "#ece3d2", doormat: "#7a1d24", lamp: { color: "#ffd89a", brightness: 0.6 } });
  const still = new Group();
  const plum = material("#6b5a8a", { roughness: 0.8 });
  const wood = material("#5a3a24", { roughness: 0.7 });
  const white = material("#f7f5ef", { roughness: 0.7 });
  const gold = material("#d4a64a", { metalness: 0.8, roughness: 0.3 });
  const black = material("#141414");

  box(still, [12, 0.9, 0.05], plum, 7, 0.45, 1.03);
  for (const x of [1.03, 12.97]) box(still, [0.05, 0.9, 9], plum, x, 0.45, 5.5);

  // A wide window over the city, with curtains.
  const glass = part(still, new PlaneGeometry(3.2, 1.5), new MeshBasicMaterial({ map: skyline() }), 7.1, 1.65, 1.06);
  glass.castShadow = false;
  for (const y of [0.88, 2.42]) box(still, [3.4, 0.08, 0.08], white, 7.1, y, 1.08);
  for (const x of [5.45, 8.75]) box(still, [0.08, 1.6, 0.08], white, x, 1.65, 1.08);
  box(still, [0.06, 1.5, 0.06], white, 7.1, 1.65, 1.1);
  for (const side of [-1.95, 1.95]) box(still, [0.5, 2.2, 0.08], plum, 7.1 + side, 1.5, 1.12);

  // A big bed with a gold blanket, and a chocolate on the pillow.
  box(still, [3, 0.4, 3], wood, 2.5, 0.2, 2.5);
  box(still, [2.85, 0.22, 2.8], white, 2.5, 0.5, 2.55);
  box(still, [2.9, 0.12, 1.9], material("#d4a64a", { roughness: 0.8 }), 2.5, 0.64, 3.05);
  for (const x of [1.85, 3.15]) box(still, [1.1, 0.18, 0.5], white, x, 0.68, 1.55);
  box(still, [3.05, 1.4, 0.14], material("#3b2f4f", { roughness: 0.9 }), 2.5, 0.85, 1.05);
  box(still, [0.12, 0.06, 0.12], material("#5a2d1a"), 3.15, 0.8, 1.6);
  box(still, [0.6, 0.55, 0.5], wood, 4.4, 0.28, 1.4);
  box(still, [0.04, 0.25, 0.04], gold, 4.4, 0.66, 1.4);
  const shade = material("#fff0c8", { emissive: color("#ffcf6a"), emissiveIntensity: 0.8, side: DoubleSide });
  part(still, new ConeGeometry(0.16, 0.22, 14, 1, true), shade, 4.4, 0.85, 1.4);

  // A wardrobe, a television, an armchair, Leo's suitcase and a rug.
  box(still, [1.8, 2.2, 0.6], wood, 10, 1.1, 1.35);
  box(still, [0.04, 2, 0.02], gold, 10, 1.1, 1.67);
  box(still, [0.5, 0.6, 2.6], wood, 12.65, 0.3, 5.5);
  box(still, [0.06, 1.2, 2.1], black, 12.42, 1.25, 5.5);
  const screen = signTexture(signLines(words.television), "#1b2b4a", "#7fd8ff", 256, 140);
  const television = new MeshStandardMaterial({ map: screen, emissive: color("#16304f"), emissiveIntensity: 0.6 });
  part(still, new PlaneGeometry(2, 1.1), television, 12.38, 1.25, 5.5).rotation.y = -Math.PI / 2;
  box(still, [0.9, 0.45, 0.9], plum, 10.5, 0.23, 7.5);
  box(still, [0.9, 0.7, 0.2], plum, 10.5, 0.65, 7.95);
  box(still, [0.7, 0.5, 0.3], material("#2f6fd0", { roughness: 0.6 }), 2.2, 0.25, 8.6);
  box(still, [0.3, 0.06, 0.06], black, 2.2, 0.53, 8.6);
  onFloor(still, 4, 3, material("#8e6bbf", { roughness: 1 }), 6.5, 6);

  const lift = drawLift(still, SUITE_LIFT);
  view.group.add(bake(still), lift.group);
  return { ...view, animate: lift.animate };
}

/** A lift in the back wall, with doors that slide open when Leo is near.
 *  Its frame goes in `still`. */
function drawLift(still: Group, { x }: Spot): { group: Group; animate(frame: Frame): void } {
  const gold = material("#d4a64a", { metalness: 0.8, roughness: 0.3 });
  box(still, [1.9, 2.5, 0.1], gold, x, 1.25, 1);
  box(still, [1.56, 2.3, 0.02], material("#2a2018", { roughness: 1 }), x, 1.15, 1.05);
  const label = signTexture([`${toPlain(words.lift.en)} ↑↓`, toPlain(words.lift.ja)], "#1a1a1a", "#ffcc55", 256, 96);
  sign(still, 0.9, 0.34, label, x, 2.62, 1.08);
  const brushed = material("#c9a75a", { metalness: 0.9, roughness: 0.25 });
  const group = new Group();
  const doors = [-1, 1].map((side) => ({ side, door: box(group, [0.75, 2.3, 0.05], brushed, x, 1.15, 1.09) }));
  let open = 0;
  const slide = () => doors.forEach(({ side, door }) => {
    // They slide behind the frame, so they get narrower.
    door.scale.x = 1 - open * 0.85;
    door.position.x = x + side * (0.38 + open * 0.33);
  });
  slide();
  return {
    group,
    animate({ state: { leo }, seconds }) {
      const near = Math.hypot(leo.x - x, leo.z - 1.9) < 2;
      open += ((near ? 1 : 0) - open) * Math.min(1, seconds * 4);
      slide();
    },
  };
}

function sign(group: Group, width: number, height: number, map: Texture, x: number, y: number, z: number): Mesh {
  const mesh = part(group, new PlaneGeometry(width, height), new MeshStandardMaterial({ map, roughness: 0.6 }), x, y, z);
  mesh.castShadow = false;
  return mesh;
}

/** Black and white marble tiles with veins. */
function marble(): Texture {
  const rng = seededRng(5);
  const spot = () => rng() * 256;
  const texture = painted(256, 256, (g) => {
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        g.fillStyle = (i + j) % 2 ? "#3a3330" : "#efe6d6";
        g.fillRect(i * 64, j * 64, 64, 64);
      }
    g.strokeStyle = "rgba(150,140,130,.35)";
    g.lineWidth = 1.5;
    for (let i = 0; i < 14; i++) {
      g.beginPath();
      g.moveTo(spot(), spot());
      g.bezierCurveTo(spot(), spot(), spot(), spot(), spot(), spot());
      g.stroke();
    }
  });
  return tiled(texture, 4, 3);
}

let cityPicture: Texture | undefined;

/** The city under a blue sky. */
function skyline(): Texture {
  return (cityPicture ??= painted(256, 160, (g) => {
    const rng = seededRng(9);
    const sky = g.createLinearGradient(0, 0, 0, 160);
    sky.addColorStop(0, "#6fb4ef");
    sky.addColorStop(1, "#cfe8ff");
    g.fillStyle = sky;
    g.fillRect(0, 0, 256, 160);
    for (let x = 0; x < 256; ) {
      const wide = 14 + rng() * 26;
      const top = 120 - rng() * 100;
      g.fillStyle = ["#5b6b80", "#6e7d91", "#4f5d70"][Math.floor(rng() * 3)];
      g.fillRect(x, top, wide, 160 - top);
      g.fillStyle = "#ffe6a0";
      for (let y = top + 6; y < 156; y += 9) for (let w = x + 3; w < x + wide - 3; w += 6) if (rng() < 0.3) g.fillRect(w, y, 3, 4);
      x += wide + 2;
    }
  }));
}
