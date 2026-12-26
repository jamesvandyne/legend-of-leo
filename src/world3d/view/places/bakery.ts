// The Word Bakery: a brick oven with a fire in it, bread on the shelves, and
// a counter with a glass case of buns.

import { CircleGeometry, ConeGeometry, CylinderGeometry, DoubleSide, Mesh, MeshBasicMaterial, MeshStandardMaterial, SphereGeometry } from "three";
import { strings3d } from "../../../text/world3d";
import type { Place } from "../../rules";
import { box, color, material, painted, part } from "../make";
import { createPile, type Pile } from "../pile";
import type { PlaceView } from "../types";
import { drawRoom, hangSign, planks, tiled } from "./room";

const WOOD = "#a8743f";
const DARK = "#5a3a22";
const LOAF = "#c07a34";
const BUNS = ["#d9a05a", "#b5702e", "#e8c07a", "#c98a3e", "#a86a2c", "#e0b06a"];

export function drawBakery(place: Place): PlaceView {
  const view = drawRoom(place, { backWall: bricks(6, 1.6), sideWalls: bricks(5, 1.6), floor: tiled(planks(), 4, 3) });
  const { group } = view;
  const pile = createPile();
  hangSign(group, strings3d.bakery, "#7a3b1c", "#ffe9b8", 3.2);

  // The oven.
  const ovenX = 2.1;
  const ovenZ = 2;
  const dome = part(
    group,
    new SphereGeometry(1.05, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2),
    new MeshStandardMaterial({ map: bricks(4, 2), roughness: 0.95 }),
    ovenX,
    0.55,
    ovenZ,
  );
  dome.scale.y = 0.9;
  pile.add(new CylinderGeometry(1.08, 1.12, 0.56, 24), "#8e8378", ovenX, 0.28, ovenZ);
  pile.add(new CylinderGeometry(0.16, 0.2, 1.2, 10), "#8e4430", ovenX - 0.2, 1.55, ovenZ - 0.3);
  // Its mouth looks a little to the east, with the fire just inside.
  const mouth = new Mesh(new CircleGeometry(0.36, 20, 0, Math.PI), new MeshBasicMaterial({ color: color("#1a0d06") }));
  mouth.position.set(ovenX + 0.6, 0.57, ovenZ + 0.9);
  mouth.rotation.y = 0.6;
  const fire = new Mesh(new ConeGeometry(0.18, 0.32, 8), new MeshBasicMaterial({ color: color("#ff9a3a") }));
  fire.position.set(ovenX + 0.62, 0.72, ovenZ + 0.93);
  fire.scale.z = 0.3;
  fire.rotation.y = 0.6;
  group.add(mouth, fire);

  // Shelves of bread.
  [0.75, 1.3, 1.85].forEach((y, shelf) => {
    pile.box([2.6, 0.06, 0.45], WOOD, 10.6, y, 1.3);
    for (let i = 0; i < 5; i++) {
      const x = 9.6 + i * 0.5;
      const kind = (i + shelf) % 3;
      if (kind) bun(pile, kind === 1 ? "#c98a3e" : "#a86a2c", x, y + 0.11, 1.32);
      else loaf(pile, x, y + 0.13, 1.32);
    }
  });
  for (const x of [9.3, 11.9]) pile.box([0.08, 1.9, 0.45], DARK, x, 0.95, 1.3);

  // The counter.
  pile.box([4, 0.95, 0.8], WOOD, 7, 0.475, 3.4);
  pile.box([4.1, 0.06, 0.88], DARK, 7, 0.97, 3.4);
  pile.box([0.45, 0.3, 0.35], "#c94f3c", 8.5, 1.15, 3.4);
  BUNS.forEach((css, i) => bun(pile, css, 5.5 + i * 0.36, 1.07, 3.4 + (i % 2 ? 0.12 : -0.12)));
  const glass = material("#cfe8ff", { transparent: true, opacity: 0.25, roughness: 0.05 });
  box(group, [2.4, 0.4, 0.6], glass, 6.4, 1.2, 3.4).castShadow = false;

  // A table with a basket of loaves, and sacks of flour.
  pile.add(new CylinderGeometry(0.55, 0.55, 0.05, 20), WOOD, 2.6, 0.72, 7.6);
  pile.add(new CylinderGeometry(0.06, 0.08, 0.7, 8), DARK, 2.6, 0.35, 7.6);
  part(group, new CylinderGeometry(0.26, 0.2, 0.16, 14, 1, true), material("#c9a46a", { roughness: 1, side: DoubleSide }), 2.6, 0.83, 7.6);
  for (let i = 0; i < 3; i++) loaf(pile, 2.5 + i * 0.1, 0.92, 7.6 + (i - 1) * 0.08, 0.8, i);
  for (const x of [11.6, 12.2]) {
    pile.add(new CylinderGeometry(0.28, 0.3, 0.5, 12), "#e8dcc0", x, 0.25, 8.4);
    pile.add(new SphereGeometry(0.2, 10, 8), "#e8dcc0", x, 0.5, 8.4, { size: [1, 0.5, 1] });
  }
  group.add(pile.mesh({ roughness: 0.7 }));

  return {
    ...view,
    animate({ time, calm }) {
      const tall = calm ? 1 : 1 + Math.sin(time * 11) * 0.12 + Math.sin(time * 7.3) * 0.1;
      fire.scale.y = tall;
      fire.position.y = 0.57 + 0.15 * tall;
    },
  };
}

function bun(pile: Pile, css: string, x: number, y: number, z: number) {
  pile.add(new SphereGeometry(0.13, 14, 10), css, x, y, z, { size: [1.25, 0.62, 1] });
}

function loaf(pile: Pile, x: number, y: number, z: number, size = 1, turn = 0) {
  pile.add(new SphereGeometry(0.14 * size, 12, 8), LOAF, x, y, z, { size: [1.8, 0.75, 0.8], turn: [0, turn, 0] });
}

const bricks = (across: number, down: number) =>
  tiled(
    painted(128, 128, (g) => {
      g.fillStyle = "#d8c3a5";
      g.fillRect(0, 0, 128, 128);
      for (let row = 0; row < 8; row++)
        for (let i = -1; i < 5; i++) {
          g.fillStyle = ["#9c4a32", "#a85538", "#8e4430", "#b15e3e"][(row * 3 + i + 8) % 4];
          g.fillRect(i * 32 + (row % 2 ? 16 : 0) + 1.5, row * 16 + 1.5, 29, 13);
        }
    }),
    across,
    down,
  );
