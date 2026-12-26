// The Kanji Workshop: tools on a pegboard, a blue plan, a bench of wooden
// parts, and a shelf of the kanji Leo built last.

import { BoxGeometry, CircleGeometry, CylinderGeometry, Mesh, MeshStandardMaterial, PlaneGeometry, TorusGeometry } from "three";
import { strings3d } from "../../../text/world3d";
import type { BuiltResults } from "../../../world/progress";
import type { Place } from "../../rules";
import { hash } from "../../rules/noise";
import { material, painted, shadowed } from "../make";
import { createPile } from "../pile";
import type { PlaceView } from "../types";
import { drawRoom, hangSign, KANJI_FONT, planks, tiled } from "./room";

const WOOD = "#9a6a3c";
const DARK = "#5a3a22";
const IRON = "#6a6e74";
const PLAIN = "#d9b27a";
const GOLDEN = "#f2cf5a";
const ON_SHELF = 8;

/** The last kanji built, newest first. They are saved in the order in which
 *  each was first built. */
export const lastBuilt = (built: BuiltResults, count: number): string[] => Object.keys(built).slice(-count).reverse();

export function drawWorkshop(place: Place): PlaceView {
  const view = drawRoom(place, {
    backWall: pegboard(),
    sideWalls: "#b07a46",
    floor: tiled(planks(), 4, 3),
    lamp: { color: "#ffd89a", brightness: 0.75 },
  });
  const { group } = view;
  const pile = createPile();
  const metal = createPile();
  for (const x of [1.6, 5, 9, 12.4]) pile.box([0.22, 2.7, 0.22], DARK, x, 1.35, 1.05);
  hangSign(group, strings3d.workshop, "#3a2416", "#f4c542", 3);

  // A saw, a hammer and rulers on the pegboard.
  metal.box([0.9, 0.26, 0.02], IRON, 10.6, 1.55, 1.04);
  pile.box([0.26, 0.18, 0.04], DARK, 11.15, 1.57, 1.04);
  const hammer = [0, 0, 0.3] as const;
  pile.box([0.06, 0.6, 0.04], WOOD, 11.6, 1.5, 1.05, { turn: hammer });
  metal.box([0.28, 0.12, 0.1], IRON, 11.6 - Math.sin(0.3) * 0.3, 1.5 + Math.cos(0.3) * 0.3, 1.05, { turn: hammer });
  pile.box([0.8, 0.05, 0.02], "#e8c84a", 9.6, 1.95, 1.04);
  metal.box([0.05, 0.6, 0.02], IRON, 12.2, 1.45, 1.04);

  // The plan on its easel.
  const plan = new Mesh(new PlaneGeometry(1.5, 1.17), new MeshStandardMaterial({ map: bluePlan(), roughness: 0.8 }));
  plan.position.set(2.9, 1.45, 1.9);
  plan.rotation.y = 0.35;
  group.add(plan);
  const easel = pile.at(2.9, 0, 1.85, 0.35);
  for (const side of [-1, 1]) easel.box([0.06, 1.7, 0.06], DARK, side * 0.6, 0.85, 0, { turn: [0, 0, -side * 0.12] });

  // The workbench, with parts and a hammer on it.
  pile.box([4, 0.14, 1.05], WOOD, 7, 0.88, 3.5);
  for (const x of [-1.8, 1.8]) for (const z of [-0.4, 0.4]) pile.box([0.12, 0.82, 0.12], DARK, 7 + x, 0.41, 3.5 + z);
  pile.box([3.7, 0.06, 0.9], DARK, 7, 0.3, 3.5);
  ["木", "日", "口", "亻", "田", "力"].forEach((part, i) => {
    const wood = shadowed(new Mesh(new BoxGeometry(0.32, 0.32, 0.32), new MeshStandardMaterial({ map: block(part, PLAIN), roughness: 0.7 })));
    wood.position.set(5.5 + i * 0.6, 1.11, 3.75);
    wood.rotation.y = i % 2 ? 0.15 : -0.1;
    group.add(wood);
  });
  const mallet = pile.at(8.6, 0.98, 3.25, 0.6);
  mallet.box([0.5, 0.05, 0.06], WOOD, 0, 0, 0);
  metal.at(8.6, 0.98, 3.25, 0.6).box([0.08, 0.12, 0.2], IRON, -0.25, 0.04, 0);

  // Logs, a sawhorse and shavings.
  for (const [x, y, z] of [
    [11.6, 0.25, 7.4],
    [12.3, 0.25, 7.4],
    [11.95, 0.62, 7.4],
    [11.6, 0.25, 8.3],
    [12.3, 0.25, 8.3],
  ]) {
    pile.add(new CylinderGeometry(0.24, 0.24, 0.85, 14), "#7a5232", x, y, z, { turn: [Math.PI / 2, 0, 0] });
    pile.add(new CircleGeometry(0.23, 14), PLAIN, x, y, z + 0.43);
  }
  pile.box([1.2, 0.1, 0.14], WOOD, 2.4, 0.6, 7.4);
  for (const x of [-0.5, 0.5]) for (const z of [-0.2, 0.2]) pile.box([0.06, 0.65, 0.06], DARK, 2.4 + x, 0.3, 7.4 + z, { turn: [z > 0 ? -0.25 : 0.25, 0, 0] });
  for (let i = 0; i < 14; i++)
    pile.add(new TorusGeometry(0.05, 0.012, 5, 10, Math.PI * 1.4), "#e8c890", 5.5 + hash(i, 1) * 3, 0.03, 4.3 + hash(i, 2) * 0.9, {
      turn: [Math.PI / 2, 0, hash(i, 3) * 6],
    });

  // The shelf of what Leo built.
  pile.box([3.4, 0.06, 0.35], DARK, 7, 1.77, 1.2);
  const shelf = Array.from({ length: ON_SHELF }, (_, i) => {
    const wood = shadowed(new Mesh(new BoxGeometry(0.3, 0.3, 0.3), material("#ffffff", { roughness: 0.7 })));
    wood.position.set(5.6 + i * 0.4, 1.95, 1.22);
    wood.visible = false;
    group.add(wood);
    return wood;
  });
  group.add(pile.mesh(), metal.mesh({ metalness: 0.7, roughness: 0.35 }));

  let shown: BuiltResults | undefined;
  return {
    ...view,
    animate({ progress: { built } }) {
      if (built === shown) return;
      shown = built;
      const last = lastBuilt(built, ON_SHELF);
      shelf.forEach((wood, i) => {
        wood.visible = i < last.length;
        if (!wood.visible) return;
        const paint = wood.material as MeshStandardMaterial;
        paint.map?.dispose();
        paint.map = block(last[i], built[last[i]] === "golden" ? GOLDEN : PLAIN);
        paint.needsUpdate = true;
      });
    },
  };
}

/** A wooden block with a kanji or a part of one on it. */
const block = (kanji: string, wood: string) =>
  painted(128, 128, (g) => {
    g.fillStyle = wood;
    g.fillRect(0, 0, 128, 128);
    g.strokeStyle = "rgba(120,70,30,.35)";
    g.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const y = i * 22;
      g.beginPath();
      g.moveTo(0, 10 + y);
      g.bezierCurveTo(40, 4 + y, 80, 18 + y, 128, 8 + y);
      g.stroke();
    }
    g.fillStyle = "#4a2c14";
    g.font = `bold 86px ${KANJI_FONT}`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(kanji, 64, 70);
  });

const pegboard = () =>
  tiled(
    painted(128, 128, (g) => {
      g.fillStyle = "#3a2a1c";
      g.fillRect(0, 0, 128, 128);
      g.fillStyle = "#1c140d";
      for (let x = 8; x < 128; x += 16)
        for (let y = 8; y < 128; y += 16) {
          g.beginPath();
          g.arc(x, y, 2.6, 0, 7);
          g.fill();
        }
    }),
    10,
    2.4,
  );

/** The plan of 森: three gaps in a frame. */
const bluePlan = () =>
  painted(256, 200, (g) => {
    g.fillStyle = "#2456a8";
    g.fillRect(0, 0, 256, 200);
    g.fillStyle = "rgba(255,255,255,.18)";
    for (let x = 0; x < 256; x += 16) g.fillRect(x, 0, 1, 200);
    for (let y = 0; y < 200; y += 16) g.fillRect(0, y, 256, 1);
    g.strokeStyle = "#ffffff";
    g.lineWidth = 4;
    g.setLineDash([10, 7]);
    g.strokeRect(98, 30, 60, 56);
    g.strokeRect(70, 96, 56, 60);
    g.strokeRect(130, 96, 56, 60);
    g.fillStyle = "#ffffff";
    g.font = `bold 26px ${KANJI_FONT}`;
    g.textAlign = "center";
    g.fillText("もり", 128, 186);
  });
