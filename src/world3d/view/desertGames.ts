// The desert's two places to play: a mud hut with a water wheel, for the
// Number Mill, and a striped tent, for Number Munch.

import {
  BoxGeometry,
  CanvasTexture,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  Mesh,
  MeshStandardMaterial,
  PlaneGeometry,
  RepeatWrapping,
  TorusGeometry,
} from "three";
import { strings3d } from "../../text/world3d";
import { MILL, TENT } from "../rules/places/desert";
import { drawSign } from "./buildings";
import type { Height } from "./land";
import { material, painted, shadowed } from "./make";
import { createPile, type Pile } from "./pile";
import type { Frame } from "./types";

const WOOD = "#8a5a34";
const DARK_WOOD = "#5a3a22";
const STRIPES = 12;

/** Their still parts go in `pile`. */
export function drawDesertGames(pile: Pile, height: Height): { group: Group; animate(frame: Frame): void } {
  const group = new Group();
  const wheel = drawMill(pile, group);
  const flag = drawTent(pile, group, height);
  return {
    group,
    animate({ seconds, time, calm }) {
      if (calm) return;
      wheel.rotation.z -= seconds * 0.7;
      flag.rotation.y = Math.sin(time * 3) * 0.4;
    },
  };
}

function drawMill(pile: Pile, group: Group): Group {
  const { x, z } = MILL;
  pile.box([3, 1.9, 2.8], "#d9a86c", x, 0.95, z);
  pile.box([3.2, 0.15, 3], "#b98552", x, 1.95, z);
  // The ends of the roof's beams.
  for (let i = 0; i < 5; i++) pile.add(new CylinderGeometry(0.06, 0.06, 0.4, 6), WOOD, x - 1.2 + i * 0.6, 1.84, z + 1.45, { turn: [Math.PI / 2, 0, 0] });
  pile.box([0.75, 1.15, 0.04], DARK_WOOD, x, 0.57, z + 1.41);
  const sign = drawSign({ label: strings3d.desert.mill, background: "#3a6e8f", ink: "#ffffff" }, 1.9, 0.56);
  sign.position.set(x, 1.47, z + 1.45);
  group.add(sign);

  // It dips in the oasis.
  const wheel = new Group();
  wheel.position.set(35.55, 0.75, 14.7);
  const parts = createPile();
  parts.add(new CylinderGeometry(0.08, 0.08, 0.6, 8), DARK_WOOD, 0, 0, 0, { turn: [Math.PI / 2, 0, 0] });
  for (const side of [0, 0.28]) parts.add(new TorusGeometry(0.95, 0.06, 6, 24), WOOD, 0, 0, side);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    parts.box([0.05, 0.95, 0.05], WOOD, Math.cos(a) * 0.47, Math.sin(a) * 0.47, 0.14, { turn: [0, 0, a - Math.PI / 2] });
    parts.box([0.32, 0.06, 0.34], WOOD, Math.cos(a) * 1.02, Math.sin(a) * 1.02, 0.14, { turn: [0, 0, a] });
  }
  wheel.add(parts.mesh());
  group.add(wheel);
  return wheel;
}

function drawTent(pile: Pile, group: Group, height: Height): Mesh {
  const { x, z } = TENT;
  const cloth = new MeshStandardMaterial({ map: stripes(), roughness: 0.8, side: DoubleSide });
  const wall = shadowed(new Mesh(new CylinderGeometry(2, 2, 1.4, 24, 1, true), cloth));
  wall.position.set(x, 0.7, z);
  const roof = shadowed(new Mesh(new ConeGeometry(2.3, 1.6, 24, 1, true), cloth));
  roof.position.set(x, 2.2, z);
  const flag = new Mesh(new PlaneGeometry(0.5, 0.3), material("#ffd34d", { side: DoubleSide }));
  flag.position.set(x + 0.25, 3.35, z);
  const sign = drawSign({ label: strings3d.desert.munch, background: "#e2573a", ink: "#ffffff" }, 1.9, 0.56);
  // Clear of the edge of the roof.
  sign.position.set(x, 1.55, z + 2.36);
  group.add(wall, roof, flag, sign);
  pile.add(new CylinderGeometry(0.03, 0.03, 0.6, 6), DARK_WOOD, x, 3.2, z);
  pile.add(new BoxGeometry(1, 1.2, 0.06), "#3a1a12", x, 0.6, z + 2);
  // Blocks to play with.
  for (const [across, css] of [[-1.6, "#ffd34d"], [1.6, "#3fa9e0"]] as const) pile.box([0.5, 0.5, 0.5], css, x + across, height(x + across, z + 2.5) + 0.23, z + 2.5, { turn: [0, 0.4, 0] });
  return flag;
}

function stripes(): CanvasTexture {
  const texture = painted(256, 32, (g) => {
    for (let i = 0; i < STRIPES; i++) {
      g.fillStyle = i % 2 ? "#ffffff" : "#e2573a";
      g.fillRect((i * 256) / STRIPES, 0, 256 / STRIPES, 32);
    }
  });
  texture.wrapS = RepeatWrapping;
  return texture;
}
