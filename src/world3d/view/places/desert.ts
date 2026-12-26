// Sunny Dunes' look.

import { CircleGeometry, ConeGeometry, CylinderGeometry, Group, PlaneGeometry, SphereGeometry } from "three";
import { strings3d } from "../../../text/world3d";
import { concat, text, type Bilingual } from "../../../text";
import type { Place, Spot, WorldMap } from "../../rules";
import { groundShare, squareAt } from "../../rules/map";
import { seededRng, smoothNoise } from "../../rules/noise";
import { desertPlan, GATE, HAY, OASIS, PARK, TROUGH } from "../../rules/places/desert";
import { drawSign } from "../buildings";
import { drawCacti, drawPalms } from "../cacti";
import { drawCamels } from "../camels";
import { drawDesertGames } from "../desertGames";
import type { Height } from "../land";
import { color } from "../make";
import { drawGround, drawSmallThings, drawWater, type Paint } from "../nature";
import { createPile, type Pile } from "../pile";
import type { PlaceView } from "../types";
import { drawWeeds } from "../weeds";

const FENCE = "#9a6a3c";
/** Red hills beyond the dunes: their middle, how wide and how high. */
const MESAS = [
  [-6, 10, 5, 4],
  [-7, 34, 6, 5],
  [70, 8, 6, 6],
  [71, 30, 5, 4],
  [20, -7, 7, 5],
  [46, -6, 5, 6],
  [60, 54, 6, 3],
  [8, 54, 5, 3],
] as const;
const SKULL = { x: 14.5, z: 30.5 };

export function drawDesert(place: Place): PlaceView {
  const { map } = place;
  const { cacti, palms } = desertPlan();
  const group = new Group();
  const height = duneHeight(map);
  const pile = createPile();
  drawPark(pile);
  drawMesas(pile);
  drawSkull(pile.at(SKULL.x, height(SKULL.x, SKULL.z), SKULL.z));
  const { camelPark, mill, munch } = strings3d.desert;
  const boards = [
    signpost(pile, height, { x: 26, z: 26.4 }, camelPark, "↓"),
    signpost(pile, height, { x: 34.4, z: 23.2 }, mill, "↑"),
    signpost(pile, height, { x: 43, z: 23.2 }, munch, "↑"),
  ];
  const games = drawDesertGames(pile, height);
  const camels = drawCamels();
  const weeds = drawWeeds(place.weeds ?? 0);
  const water = drawWater(map, {
    css: "#2f8fae",
    opacity: 0.82,
    area: { x: OASIS.x, z: OASIS.z, width: OASIS.rx * 2 + 4, depth: OASIS.rz * 2 + 3 },
  });
  const parkSign = drawSign({ label: strings3d.desert.camelPark, background: "#f4c542", ink: "#7a3b1c" }, 2.1, 0.62);
  parkSign.position.set((GATE[0] + GATE[1] + 1) / 2, 1.55, PARK.top + 0.5);
  group.add(
    drawGround(map, height, paintSand(map)),
    ...drawSmallThings(map, height, seededRng(17)),
    ...drawCacti(cacti, height),
    drawPalms(palms, height),
    pile.mesh({ roughness: 0.95 }),
    parkSign,
    ...boards,
    water.mesh,
    games.group,
    camels.group,
    weeds.group,
  );
  return {
    group,
    height,
    haze: "#e3bf86",
    animate(frame) {
      games.animate(frame);
      camels.animate(frame);
      weeds.animate(frame);
      if (!frame.calm) water.animate(frame.time);
    },
  };
}

/** Rolling dunes, flatter along the paths and in the park, that dip under
 *  the oasis. */
export const duneHeight =
  (map: WorldMap): Height =>
  (x, z) => {
    const water = groundShare(map, x, z, "water");
    const flat = groundShare(map, x, z, "path") + groundShare(map, x, z, "grass");
    const dunes = smoothNoise(x * 0.16 + 7, z * 0.16) * 0.55 * (1 - flat * 0.7) * (1 - water);
    const bumps = (smoothNoise(x * 1.3 + 50, z * 1.3) - 0.5) * 0.05;
    const hills = squareAt(map, x, z) < 0 ? smoothNoise(x * 0.3, z * 0.3) * 1.2 : 0;
    return dunes + bumps + hills - 0.55 * water;
  };

/** Sand in waves, with paths, the park's grass and the oasis's banks. */
export function paintSand(map: WorldMap): Paint {
  const sand = [color("#ebc480"), color("#d39a58")];
  const path = [color("#c9a27a"), color("#b98f66")];
  const grass = [color("#8fb35a"), color("#a8c46a")];
  const bank = color("#8f7a4a");
  const bed = color("#2e5a52");
  return (c, x, z) => {
    const patches = smoothNoise(x * 0.6, z * 0.6);
    const specks = smoothNoise(x * 2.7 + 9, z * 2.7);
    c.copy(sand[0]).lerp(sand[1], patches * 0.8 + Math.sin(x * 1.7 + z * 0.6 + patches * 4) * 0.1 + 0.1);
    const onPath = groundShare(map, x, z, "path");
    if (onPath) c.lerp(path[0].clone().lerp(path[1], specks), Math.min(1, onPath * 1.4));
    const onGrass = groundShare(map, x, z, "grass");
    if (onGrass) c.lerp(grass[0].clone().lerp(grass[1], specks), Math.min(1, onGrass * 1.6));
    const inWater = groundShare(map, x, z, "water");
    if (inWater) c.lerp(inWater > 0.5 ? bed : bank, Math.min(1, inWater * 1.7));
  };
}

/** The Camel Park's fence and gate, and what is in it. */
function drawPark(pile: Pile): void {
  const [left, right, top, bottom] = [PARK.left, PARK.right, PARK.top, PARK.bottom].map((n) => n + 0.5);
  const rail = (from: Spot, to: Spot) => {
    const long = Math.hypot(to.x - from.x, to.z - from.z);
    const face = Math.atan2(to.x - from.x, to.z - from.z);
    for (const y of [0.35, 0.7]) pile.box([0.07, 0.07, long], FENCE, (from.x + to.x) / 2, y, (from.z + to.z) / 2, { turn: [0, face, 0] });
    const posts = Math.round(long / 1.2);
    for (let i = 0; i <= posts; i++) {
      const k = i / posts;
      pile.box([0.12, 0.9, 0.12], FENCE, from.x + (to.x - from.x) * k, 0.45, from.z + (to.z - from.z) * k);
    }
  };
  rail({ x: left, z: top }, { x: GATE[0], z: top });
  rail({ x: GATE[1] + 1, z: top }, { x: right, z: top });
  rail({ x: left, z: bottom }, { x: right, z: bottom });
  rail({ x: left, z: top }, { x: left, z: bottom });
  rail({ x: right, z: top }, { x: right, z: bottom });
  for (const x of [GATE[0] - 0.1, GATE[1] + 1.1]) pile.box([0.14, 1.85, 0.14], FENCE, x, 0.92, top);

  pile.box([1.6, 0.35, 0.5], FENCE, TROUGH.x, 0.18, TROUGH.z);
  pile.add(new PlaneGeometry(1.45, 0.38), "#3fa9e0", TROUGH.x, 0.36, TROUGH.z, { turn: [-Math.PI / 2, 0, 0] });
  pile.add(new CylinderGeometry(0.45, 0.45, 0.6, 12), "#e0c062", HAY.x, 0.45, HAY.z, { turn: [0, 0, Math.PI / 2] });
}

function drawMesas(pile: Pile): void {
  for (const [x, z, wide, tall] of MESAS) {
    pile.add(new CylinderGeometry(wide * 0.8, wide, tall, 9), "#c0703f", x, tall / 2 - 0.3, z, { turn: [0, x, 0] });
    pile.add(new CircleGeometry(wide * 0.8, 9), "#d98a52", x, tall - 0.29, z, { turn: [-Math.PI / 2, 0, 0] });
    pile.add(new CylinderGeometry(wide * 0.4, wide * 0.55, tall * 0.6, 7), "#c0703f", x + wide * 0.6, tall * 0.3 - 0.3, z + wide * 0.5);
  }
}

/** A bleached skull with horns, for fun. */
function drawSkull(pile: Pile): void {
  const bone = "#efe6d2";
  pile.add(new SphereGeometry(0.2, 10, 8), bone, 0, 0.15, 0);
  pile.box([0.22, 0.12, 0.2], bone, 0, 0.08, 0.14);
  for (const side of [-1, 1]) pile.add(new ConeGeometry(0.05, 0.4, 6), bone, side * 0.25, 0.25, 0, { turn: [0, 0, -side * 1.1] });
}

/** A post beside the path, with a board that says what is which way. */
function signpost(pile: Pile, height: Height, { x, z }: Spot, name: Bilingual, way: string) {
  const y = height(x, z);
  pile.add(new CylinderGeometry(0.05, 0.06, 1.3, 8), "#6b4a2e", x, y + 0.65, z);
  pile.box([1.36, 0.46, 0.05], "#7a5532", x, y + 1.15, z + 0.06);
  const label = { en: concat(text`${way} `, name.en), ja: name.ja };
  const board = drawSign({ label, background: "#f1e3c2", ink: "#4a2e14" }, 1.3, 0.42);
  board.position.set(x, y + 1.15, z + 0.09);
  return board;
}
