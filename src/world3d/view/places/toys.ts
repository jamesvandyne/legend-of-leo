// The Toy Shop: two carnival games, shelves of toys, and a counter with a
// board that shows the tickets Leo has won.

import { ConeGeometry, CylinderGeometry, Mesh, MeshStandardMaterial, PlaneGeometry, SphereGeometry } from "three";
import { toPlain } from "../../../text";
import { strings3d } from "../../../text/world3d";
import type { Fun3d } from "../../../world/progress";
import type { Place } from "../../rules";
import { PODIUM } from "../../rules/places/toys";
import { drawBooth, drawCans } from "../fair/cans";
import { stripes } from "../fair/stripes";
import { drawMat, drawPopUps } from "../fair/whack";
import { material, painted, signLines, signTexture } from "../make";
import { createPile, type Pile } from "../pile";
import type { PlaceView } from "../types";
import { drawRoom, hangSign, planks, tiled } from "./room";

const { fair: words } = strings3d;
const WOOD = "#c08a50";
const DARK = "#5a3a22";
const RED = "#e74c3c";
const YELLOW = "#f4c542";
const GREEN = "#2f9e5a";
const BLUE = "#3f8fd6";
const PURPLE = "#8e44ad";
const FLAGS = [RED, YELLOW, GREEN, BLUE, PURPLE];
const FLAG_COUNT = 22;
const COUNTER = { x: 6.9, z: 1.6 };

export function drawToys(place: Place): PlaceView {
  const view = drawRoom(place, {
    backWall: tiled(stripes("#fbe3ee", "#fff4f8", 10), 4, 1),
    sideWalls: tiled(stripes("#e2f1fb", "#f4fbff", 10), 4, 1),
    floor: tiled(planks(), 4, 3),
    lamp: { color: "#fff1d6", brightness: 0.6 },
  });
  const { group } = view;
  const pile = createPile();
  hangSign(group, words.sign, BLUE, "#ffffff", 4.4);

  // Bunting across the room.
  for (let i = 0; i < FLAG_COUNT; i++) {
    const sag = Math.sin((i / (FLAG_COUNT - 1)) * Math.PI) * 0.5;
    pile.add(new ConeGeometry(0.13, 0.26, 3), FLAGS[i % FLAGS.length], 1.3 + i * 0.53, 2.55 - sag, 1.15, { turn: [Math.PI, 0, 0] });
  }

  drawMat(pile);
  const podium = pile.at(PODIUM.x, 0, PODIUM.z);
  podium.add(new CylinderGeometry(0.3, 0.36, 0.8, 14), RED, 0, 0.4, 0);
  podium.add(new CylinderGeometry(0.18, 0.18, 0.06, 14), YELLOW, 0, 0.83, 0);
  podium.box([0.05, 0.24, 0.05], DARK, 0, 0.98, -0.04);
  const sign = new Mesh(new PlaneGeometry(1.5, 0.45), new MeshStandardMaterial({ map: signTexture(signLines(words.whack), GREEN, "#ffffff"), roughness: 0.6 }));
  sign.position.set(PODIUM.x, 1.15, PODIUM.z);
  // Tipped back, to be read from above.
  sign.rotation.x = -0.6;
  group.add(sign);
  drawBooth(group, pile);

  for (const z of [3.2, 5.2]) toyShelf(pile, z);

  // The ticket counter.
  pile.box([1.6, 0.9, 0.6], BLUE, COUNTER.x, 0.45, COUNTER.z);
  pile.box([1.7, 0.05, 0.66], "#ffffff", COUNTER.x, 0.92, COUNTER.z);
  [RED, YELLOW, BLUE, GREEN].forEach((css, i) => pile.add(new SphereGeometry(0.1, 10, 8), css, COUNTER.x - 0.5 + i * 0.33, 1.04, COUNTER.z - 0.1));
  const paint = material("#ffffff", { roughness: 0.6 });
  const board = new Mesh(new PlaneGeometry(1.7, 0.85), paint);
  board.position.set(COUNTER.x, 1.55, 1.05);
  group.add(board);
  group.add(pile.mesh({ roughness: 0.7 }));

  const popUps = drawPopUps(group);
  const cans = drawCans(group);
  let shown = "";
  return {
    ...view,
    animate(frame) {
      const round = frame.state.fair?.round ?? null;
      popUps(round?.game === "whack" ? round : null, frame);
      cans(round?.game === "cans" ? round : null, frame);
      const { fun3d } = frame.progress;
      const now = `${fun3d.tickets} ${fun3d.whackBest}`;
      if (now === shown) return;
      shown = now;
      paint.map?.dispose();
      paint.map = ticketBoard(fun3d);
      paint.needsUpdate = true;
    },
  };
}

/** Balls, blocks and teddy bears on three shelves against the west wall. */
function toyShelf(pile: Pile, z: number) {
  pile.box([0.45, 1.8, 1.6], WOOD, 1.25, 0.9, z);
  for (let row = 0; row < 3; row++)
    for (let i = 0; i < 3; i++) {
      const at = pile.at(1.45, 0.45 + row * 0.55, z - 0.5 + i * 0.5, Math.PI / 2);
      const kind = (row + i) % 3;
      if (kind === 0) at.add(new SphereGeometry(0.14, 12, 10), [RED, BLUE, YELLOW][i], 0, 0.14, 0);
      else if (kind === 1) at.box([0.22, 0.22, 0.22], [GREEN, "#e67e22", PURPLE][i], 0, 0.11, 0, { turn: [0, 0.4, 0] });
      else {
        const fur = "#a0703a";
        at.add(new SphereGeometry(0.12, 10, 8), fur, 0, 0.12, 0);
        at.add(new SphereGeometry(0.09, 10, 8), fur, 0, 0.3, 0);
        for (const side of [-1, 1]) at.add(new SphereGeometry(0.035, 6, 5), fur, side * 0.07, 0.38, 0);
      }
    }
}

/** The tickets Leo has, and his best round of Whack-a-Slime. */
const ticketBoard = ({ tickets, whackBest }: Fun3d) =>
  painted(512, 256, (g) => {
    g.fillStyle = YELLOW;
    g.fillRect(0, 0, 512, 256);
    g.strokeStyle = "#7a3b1c";
    g.lineWidth = 12;
    g.strokeRect(6, 6, 500, 244);
    g.fillStyle = "#7a3b1c";
    g.textBaseline = "middle";
    const font = (size: number) => (g.font = `bold ${size}px system-ui,"Hiragino Maru Gothic ProN",sans-serif`);
    [
      { label: words.tickets, count: tickets },
      { label: words.bestScore, count: whackBest },
    ].forEach(({ label, count }, i) => {
      const y = 70 + i * 116;
      g.textAlign = "left";
      font(40);
      g.fillText(toPlain(label.en), 30, y - 22);
      font(34);
      g.fillText(toPlain(label.ja), 30, y + 24);
      g.textAlign = "right";
      font(92);
      g.fillText(String(count), 484, y + 4, 200);
    });
  });
