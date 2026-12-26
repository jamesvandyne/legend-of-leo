// The coffee shop: a long counter with a steaming espresso machine and a
// glass case of cookies and biscotti, and little tables.

import {
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  IcosahedronGeometry,
  Mesh,
  MeshStandardMaterial,
  SphereGeometry,
} from "three";
import { toPlain } from "../../../text";
import { strings3d } from "../../../text/world3d";
import type { Place } from "../../rules";
import { drawSign } from "../buildings";
import { box, color, material, painted, roughen } from "../make";
import { createPile, type Pile } from "../pile";
import { drawCup } from "../streets";
import type { PlaceView } from "../types";
import { drawRoom, hangPicture, KANJI_FONT, planks, tiled } from "./room";

const WOOD = "#6b4226";
const DARK = "#3a2416";
const MARBLE = "#ece6da";
const CHROME = "#d8dde2";
const BLACK = "#1d1d1f";
const WHITE = "#ffffff";
const PRICES = ["¥300", "¥450", "¥400", "¥150", "¥120"];

const PUFFS = 5;
const PUFF_LIFE = 1.6;

export function drawCafe(place: Place): PlaceView {
  const view = drawRoom(place, {
    backWall: bricks(),
    sideWalls: "#f3e9d6",
    floor: tiled(planks(["#754424", "#6e3f22", "#7c4a29", "#67391f"]), 4, 3),
    lamp: { color: "#ffd39a", brightness: 0.7 },
  });
  const { group } = view;
  const pile = createPile();
  const metal = createPile();
  for (const x of [1.03, 12.97]) pile.box([0.05, 0.9, 9], WOOD, x, 0.45, 5.5);

  // The counter.
  pile.box([7.7, 1.05, 0.8], DARK, 5.85, 0.53, 2.5);
  pile.box([7.9, 0.07, 0.95], MARBLE, 5.85, 1.08, 2.5);
  for (let i = 0; i < 8; i++) pile.box([0.87, 0.8, 0.02], WOOD, 2.5 + i * 0.955, 0.5, 2.91);

  espressoMachine(pile.at(4, 1.12, 2.35), metal.at(4, 1.12, 2.35));
  // A grinder full of beans.
  pile.box([0.25, 0.35, 0.3], BLACK, 2.6, 1.29, 2.4);
  pile.add(new ConeGeometry(0.14, 0.3, 14), "#8a6a48", 2.6, 1.62, 2.4, { turn: [Math.PI, 0, 0] });

  // The glass case.
  pile.box([1.6, 0.06, 0.85], MARBLE, 8.7, 1.12, 2.45);
  const glass = material("#dff2fa", { transparent: true, opacity: 0.28, roughness: 0.05 });
  box(group, [1.5, 0.5, 0.75], glass, 8.7, 1.4, 2.45).castShadow = false;
  for (const z of [2.3, 2.6]) {
    cookies(pile.at(8.25, 1.17, z));
    biscotti(pile.at(9.15, 1.17, z));
  }
  const sign = drawSign({ label: strings3d.cookies, background: "#fff7e6", ink: "#7a3b1c" }, 1.3);
  sign.position.set(8.7, 0.8, 2.93);
  group.add(sign);

  // The menu, and shelves of jars and coffee beans.
  hangPicture(group, menu(), 1.9, 1.3, 5.2, 1.98);
  for (const y of [1.8, 2.3]) pile.box([2.2, 0.05, 0.3], WOOD, 10.2, y, 1.15);
  for (let i = 0; i < 6; i++) {
    pile.add(new CylinderGeometry(0.09, 0.09, 0.2, 12), ["#4a2c1a", "#7a4a2e", "#c8924e"][i % 3], 9.3 + i * 0.35, 1.93, 1.15);
    pile.add(new CylinderGeometry(0.095, 0.095, 0.04, 12), "#e8f0f2", 9.3 + i * 0.35, 2.05, 1.15);
  }
  for (let i = 0; i < 4; i++) pile.add(new CylinderGeometry(0.18, 0.22, 0.36, 10), "#b89a6a", 9.6 + i * 0.45, 2.5, 1.2, { size: [1, 1, 0.6] });

  // Lamps on long cords.
  const shades = createPile();
  const bulbs = createPile();
  for (const [x, z] of [
    [3, 5],
    [7, 5],
    [10.5, 6.5],
  ]) {
    pile.add(new CylinderGeometry(0.01, 0.01, 0.9, 4), BLACK, x, 2.35, z);
    shades.add(new ConeGeometry(0.22, 0.22, 16, 1, true), "#2f2f2f", x, 1.85, z);
    bulbs.add(new SphereGeometry(0.07, 10, 8), "#fff3c4", x, 1.76, z);
  }

  for (const [x, z] of [
    [10.5, 6.5],
    [10.5, 8.8],
    [3.2, 7.5],
  ])
    table(pile.at(x, 0, z));

  // A plant and a sack of beans.
  pile.add(new CylinderGeometry(0.25, 0.2, 0.45, 14), "#b5651d", 1.6, 0.22, 9.4);
  pile.add(roughen(new IcosahedronGeometry(0.42, 2), 0.4, "soft"), "#3d7f30", 1.6, 0.75, 9.4, { size: [1, 1.2, 1] });
  pile.add(roughen(new IcosahedronGeometry(0.3, 2), 0.2, "soft"), "#b89a6a", 12.4, 0.28, 2.8, { size: [1, 1.1, 0.9] });

  const steam = drawSteam();
  steam.group.position.set(4, 1.35, 2.75);
  const glow = bulbs.mesh({ emissive: color("#ffd77a"), emissiveIntensity: 1.2 });
  glow.castShadow = false;
  group.add(pile.mesh({ roughness: 0.6 }), metal.mesh({ metalness: 0.7, roughness: 0.25 }), shades.mesh({ side: DoubleSide }), glow, steam.group);
  return {
    ...view,
    animate: ({ time, calm }) => steam.animate(calm ? 0 : time),
  };
}

function espressoMachine(pile: Pile, metal: Pile) {
  metal.box([1.1, 0.55, 0.55], CHROME, 0, 0.28, 0);
  pile.box([1.14, 0.06, 0.58], BLACK, 0, 0.57, 0);
  pile.box([1, 0.12, 0.04], "#b33a2a", 0, 0.42, 0.28);
  for (const x of [-0.28, 0.28]) {
    metal.add(new CylinderGeometry(0.07, 0.08, 0.08, 14), CHROME, x, 0.2, 0.32);
    pile.box([0.05, 0.03, 0.22], BLACK, x, 0.13, 0.42);
    pile.add(new CylinderGeometry(0.04, 0.035, 0.07, 12), WHITE, x, 0.04, 0.36);
  }
  metal.add(new CylinderGeometry(0.012, 0.012, 0.3, 6), CHROME, 0.5, 0.1, 0.3, { turn: [0, 0, 0.25] });
  pile.add(new CylinderGeometry(0.06, 0.06, 0.02, 16), "#fff8e8", 0, 0.33, 0.29, { turn: [Math.PI / 2, 0, 0] });
  for (let i = 0; i < 4; i++) pile.add(new CylinderGeometry(0.04, 0.035, 0.07, 12), WHITE, -0.36 + i * 0.24, 0.64, -0.05);
}

function cookies(pile: Pile) {
  pile.add(new CylinderGeometry(0.22, 0.2, 0.02, 20), WHITE, 0, 0, 0);
  for (let i = 0; i < 4; i++) {
    const x = Math.cos(i * 1.6) * 0.1;
    const y = 0.025 + i * 0.012;
    const z = Math.sin(i * 1.6) * 0.08;
    pile.add(new CylinderGeometry(0.07, 0.07, 0.025, 16), "#c8924e", x, y, z);
    for (let chip = 0; chip < 4; chip++)
      pile.add(new SphereGeometry(0.009, 5, 4), DARK, x + Math.cos(chip * 2) * 0.035, y + 0.015, z + Math.sin(chip * 2) * 0.035);
  }
}

function biscotti(pile: Pile) {
  pile.add(new CylinderGeometry(0.22, 0.2, 0.02, 20), WHITE, 0, 0, 0);
  for (let i = 0; i < 5; i++) pile.box([0.2, 0.06, 0.05], "#d8b47a", 0, 0.04, -0.12 + i * 0.06, { turn: [0, 0.2, 0] });
}

/** A round table with a cup on it and a chair each side. */
function table(pile: Pile) {
  pile.add(new CylinderGeometry(0.38, 0.38, 0.05, 20), WOOD, 0, 0.74, 0);
  pile.add(new CylinderGeometry(0.035, 0.035, 0.72, 8), BLACK, 0, 0.37, 0);
  pile.add(new CylinderGeometry(0.2, 0.22, 0.04, 14), BLACK, 0, 0.02, 0);
  drawCup(pile, 0.1, 0.765, 0);
  for (const side of [-1, 1]) {
    // Its back is away from the table.
    const chair = pile.at(side * 0.62, 0, 0, (-side * Math.PI) / 2);
    chair.box([0.4, 0.05, 0.4], WOOD, 0, 0.45, 0);
    chair.box([0.4, 0.45, 0.05], WOOD, 0, 0.7, -0.18);
    for (const x of [-0.17, 0.17]) for (const z of [-0.17, 0.17]) chair.add(new CylinderGeometry(0.02, 0.02, 0.45, 6), BLACK, x, 0.22, z);
  }
}

/** Puffs of steam that rise, grow and fade, one after another. */
function drawSteam(): { group: Group; animate(time: number): void } {
  const group = new Group();
  const shape = new SphereGeometry(0.06, 8, 6);
  const puffs = Array.from({ length: PUFFS }, () => {
    const puff = new Mesh(shape, material("#f4f4f4", { transparent: true, depthWrite: false }));
    group.add(puff);
    return puff;
  });
  return {
    group,
    animate(time) {
      puffs.forEach((puff, i) => {
        const turns = time / PUFF_LIFE + i / PUFFS;
        const age = turns % 1;
        // Each puff starts from another spot along the machine.
        const from = Math.sin(Math.floor(turns) * 12.9 + i * 4.1);
        puff.position.set(from * 0.3 + age * 0.08, age * 0.75, 0);
        puff.scale.setScalar(0.7 + age * 1.1);
        (puff.material as MeshStandardMaterial).opacity = 0.5 * (1 - age);
      });
    },
  };
}

const bricks = () =>
  tiled(
    painted(128, 128, (g) => {
      g.fillStyle = "#d9cfc0";
      g.fillRect(0, 0, 128, 128);
      for (let row = 0; row < 8; row++)
        for (let i = -1; i < 4; i++) {
          g.fillStyle = ["#a5523a", "#9a4a33", "#b05c42", "#8f4530"][(row * 3 + i + 8) % 4];
          g.fillRect(i * 32 + (row % 2) * 16 + 2, row * 16 + 2, 28, 12);
        }
    }),
    6,
    1.6,
  );

const menu = () =>
  painted(380, 260, (g) => {
    g.fillStyle = "#23302a";
    g.fillRect(0, 0, 380, 260);
    g.strokeStyle = "#8a5a34";
    g.lineWidth = 14;
    g.strokeRect(0, 0, 380, 260);
    g.fillStyle = "#f5efe0";
    g.textAlign = "center";
    g.font = `bold 30px ${KANJI_FONT}`;
    g.fillText(`${toPlain(strings3d.menu.en)}  ${toPlain(strings3d.menu.ja)}`, 190, 50);
    strings3d.menuItems.forEach(({ en, ja }, i) => {
      const y = 92 + i * 34;
      g.textAlign = "left";
      g.font = `20px ${KANJI_FONT}`;
      g.fillText(toPlain(en), 26, y);
      g.font = `16px ${KANJI_FONT}`;
      g.fillText(toPlain(ja), 170, y);
      g.textAlign = "right";
      g.font = `20px ${KANJI_FONT}`;
      g.fillText(PRICES[i], 354, y);
    });
  });
