// The Kanji School: a blackboard, the teacher's desk, and desks for pupils.

import { CircleGeometry, CylinderGeometry, Mesh, MeshStandardMaterial, PlaneGeometry, SphereGeometry, TorusGeometry } from "three";
import { strings3d } from "../../../text/world3d";
import type { Place } from "../../rules";
import { hash } from "../../rules/noise";
import { color, material, painted } from "../make";
import { createPile, type Pile } from "../pile";
import type { PlaceView } from "../types";
import { drawRoom, hangPicture, hangSign, KANJI_FONT, planks, tiled } from "./room";

const WOOD = "#b98a52";
const DARK = "#5a3a22";
const IRON = "#4a5058";
const PAPER = "#fff8e6";
const BOOKS = ["#c0392b", "#2f6fd0", "#f4c542", "#2f9e5a", "#8e44ad", "#e67e22"];

export function drawSchool(place: Place): PlaceView {
  const view = drawRoom(place, {
    backWall: "#f1e6cf",
    sideWalls: "#e9dcc1",
    floor: tiled(planks(), 4, 3),
    lamp: { color: "#fff1d6", brightness: 0.6 },
  });
  const { group } = view;
  const pile = createPile();
  hangSign(group, strings3d.school, "#2f6b3f", "#ffffff", 2.6);

  // The blackboard, with a ledge for chalk.
  pile.box([4.6, 1.4, 0.06], "#6b4a2e", 7, 1.5, 1.03);
  hangPicture(group, blackboard(), 4.4, 1.25, 7, 1.5, 1.07);
  pile.box([4.4, 0.05, 0.12], DARK, 7, 0.82, 1.12);

  // A clock and a poster.
  const face = new Mesh(new CircleGeometry(0.28, 24), material("#ffffff"));
  face.position.set(10.6, 2.2, 1.02);
  group.add(face);
  pile.add(new TorusGeometry(0.28, 0.03, 6, 24), DARK, 10.6, 2.2, 1.02);
  for (const [turn, long] of [
    [0, 0.2],
    [2.1, 0.14],
  ])
    pile.box([0.02, long, 0.01], "#222222", 10.6 + (Math.sin(turn) * long) / 2, 2.2 + (Math.cos(turn) * long) / 2, 1.04, { turn: [0, 0, -turn] });
  hangPicture(group, poster(), 1, 1, 3.4, 1.6, 1.03);

  // A bookshelf.
  pile.box([1.4, 1.6, 0.4], WOOD, 11.9, 0.8, 1.35);
  for (let shelf = 0; shelf < 3; shelf++)
    for (let i = 0; i < 6; i++)
      pile.box([0.14, 0.36, 0.28], BOOKS[(i + shelf) % 6], 11.4 + i * 0.2, 0.42 + shelf * 0.5, 1.45, { turn: [0, 0, i % 3 === 2 ? 0.12 : 0] });

  // Windows.
  const pane = new MeshStandardMaterial({ color: color("#bfe3ff"), emissive: color("#5a8ab5"), emissiveIntensity: 0.4, roughness: 0.2 });
  for (const z of [3.5, 6.5])
    for (const [x, side] of [
      [1.02, 1],
      [12.98, -1],
    ]) {
      const window = new Mesh(new PlaneGeometry(1.4, 1), pane);
      window.position.set(x + side * 0.02, 1.6, z);
      window.rotation.y = (side * Math.PI) / 2;
      group.add(window);
      pile.box([0.02, 1.12, 1.52], "#ffffff", x, 1.6, z);
    }

  // The teacher's desk, with a book and an apple.
  pile.box([1.9, 0.08, 0.8], WOOD, 7, 0.78, 2.55);
  pile.box([1.8, 0.7, 0.06], DARK, 7, 0.4, 2.9);
  for (const side of [-1, 1]) pile.box([0.08, 0.75, 0.7], DARK, 7 + side * 0.88, 0.38, 2.55);
  pile.box([0.5, 0.07, 0.36], "#c0392b", 6.6, 0.86, 2.5, { turn: [0, 0.2, 0] });
  pile.add(new SphereGeometry(0.09, 12, 10), "#d63a2f", 7.5, 0.91, 2.45);

  for (const z of [5.5, 7.5]) for (const x of [2.5, 4.5, 9.5, 11.5]) desk(pile.at(x, 0, z), hash(x * 2, z * 2) - 0.5);
  group.add(pile.mesh());
  return view;
}

/** A pupil's desk and chair, with a notebook turned a little. */
function desk(pile: Pile, turn: number) {
  pile.box([0.8, 0.05, 0.55], WOOD, 0, 0.62, 0);
  for (const x of [-0.35, 0.35]) for (const z of [-0.22, 0.22]) pile.add(new CylinderGeometry(0.025, 0.025, 0.6, 6), IRON, x, 0.3, z);
  pile.box([0.6, 0.04, 0.45], WOOD, 0, 0.4, 0.55);
  pile.box([0.6, 0.4, 0.04], WOOD, 0, 0.6, 0.78);
  for (const x of [-0.26, 0.26]) pile.add(new CylinderGeometry(0.02, 0.02, 0.4, 6), IRON, x, 0.2, 0.55);
  pile.box([0.3, 0.02, 0.22], PAPER, 0.05, 0.66, -0.02, { turn: [0, turn, 0] });
  pile.add(new CylinderGeometry(0.01, 0.01, 0.18, 5), "#f4c542", 0.28, 0.66, 0.05, { turn: [Math.PI / 2, 0, 0] });
}

const blackboard = () =>
  painted(512, 146, (g) => {
    g.fillStyle = "#24503a";
    g.fillRect(0, 0, 512, 146);
    // Where chalk was wiped off.
    g.fillStyle = "rgba(255,255,255,.05)";
    for (let i = 0; i < 40; i++) g.fillRect(hash(i, 1) * 512, hash(i, 2) * 146, 60, 2);
    g.textAlign = "center";
    const kanji = [
      ["森", "もり"],
      ["林", "はやし"],
      ["木", "き"],
    ];
    kanji.forEach(([k, reading], i) => {
      const x = 156 + i * 100;
      g.fillStyle = "#f4f1e6";
      g.font = `600 60px ${KANJI_FONT}`;
      g.fillText(k, x, 66);
      g.fillStyle = "#ffe48a";
      g.font = `600 24px ${KANJI_FONT}`;
      g.fillText(reading, x, 98);
    });
    g.fillStyle = "#ffb3c8";
    g.fillText("よくできました！", 400, 134);
  });

const poster = () =>
  painted(256, 256, (g) => {
    g.fillStyle = PAPER;
    g.fillRect(0, 0, 256, 256);
    g.textAlign = "center";
    g.font = `600 88px ${KANJI_FONT}`;
    g.fillStyle = "#c0392b";
    g.fillText("日 月", 128, 110);
    g.fillStyle = "#2f6b3f";
    g.fillText("山 川", 128, 220);
  });
