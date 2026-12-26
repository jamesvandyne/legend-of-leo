// Leo's room: his bed, his desk and books, and a bed for Sophie.

import { CircleGeometry, CylinderGeometry, IcosahedronGeometry, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, RingGeometry, TorusGeometry } from "three";
import type { Place } from "../../rules";
import { hash } from "../../rules/noise";
import { bake } from "../bake";
import { box, material, painted, part, roughen } from "../make";
import type { PlaceView } from "../types";
import { drawRoom } from "./room";

const BOOKS = ["#d9534f", "#f4c542", "#3f8fd6", "#5cb85c", "#8e6bbf", "#f08a4b"];

export function drawHome(place: Place): PlaceView {
  const view = drawRoom(place, { backWall: "#f3e3c3", sideWalls: "#f3e3c3", doormat: "#3f7a4a", haze: "#1d1712" });
  const { group } = view;
  const trim = material("#b98a5a", { roughness: 0.8 });
  const wood = material("#8a5a34", { roughness: 0.8 });
  const white = material("#f7f5ef", { roughness: 0.7 });
  const covers = BOOKS.map((c) => material(c));

  box(group, [12, 0.9, 0.05], trim, 7, 0.45, 1.03);
  for (const x of [1.03, 12.97]) box(group, [0.05, 0.9, 9], trim, x, 0.45, 5.5);

  // A window and a poster.
  box(group, [1.7, 1.2, 0.06], white, 7.6, 1.6, 1.03);
  const sky = new Mesh(new PlaneGeometry(1.5, 1), new MeshBasicMaterial({ color: "#9fd3ff" }));
  sky.position.set(7.6, 1.6, 1.07);
  group.add(sky);
  box(group, [1.5, 0.06, 0.04], white, 7.6, 1.6, 1.09);
  box(group, [0.06, 1, 0.04], white, 7.6, 1.6, 1.09);
  const poster = new Mesh(new PlaneGeometry(0.8, 1), new MeshStandardMaterial({ map: swordPoster(), roughness: 0.8 }));
  poster.position.set(4.6, 1.7, 1.06);
  group.add(poster);

  // Leo's bed.
  box(group, [1.9, 0.35, 2.9], wood, 2, 0.2, 2.5);
  box(group, [1.8, 0.2, 2.7], white, 2, 0.47, 2.55);
  box(group, [1.86, 0.12, 1.8], material("#2f6fd0", { roughness: 0.9 }), 2, 0.6, 3.05);
  box(group, [1.2, 0.16, 0.5], white, 2, 0.63, 1.55);
  box(group, [1.95, 1.05, 0.1], wood, 2, 0.62, 1.08);

  // His desk and chair.
  box(group, [2.8, 0.08, 0.9], wood, 10.5, 0.76, 1.5);
  for (const x of [9.2, 11.8]) for (const z of [1.15, 1.85]) box(group, [0.07, 0.74, 0.07], wood, x, 0.37, z);
  box(group, [0.6, 0.06, 0.6], wood, 10.4, 0.45, 2.45);
  box(group, [0.6, 0.6, 0.06], wood, 10.4, 0.75, 2.75);
  for (const x of [10.15, 10.65]) for (const z of [2.2, 2.7]) box(group, [0.05, 0.44, 0.05], wood, x, 0.22, z);
  covers.slice(0, 4).forEach((c, i) => box(group, [0.5, 0.07, 0.36], c, 9.6, 0.84 + i * 0.075, 1.45));

  // A bookshelf.
  box(group, [0.5, 1.9, 2.8], wood, 12.7, 0.95, 4.5);
  for (let shelf = 0; shelf < 4; shelf++) {
    box(group, [0.46, 0.05, 2.7], trim, 12.66, 0.2 + shelf * 0.45, 4.5);
    for (let i = 0; i < 9; i++) {
      const tall = 0.24 + hash(shelf, i) * 0.14;
      box(group, [0.3, tall, 0.2], covers[(shelf * 3 + i) % 6], 12.6, 0.23 + shelf * 0.45 + tall / 2, 3.4 + i * 0.27);
    }
  }

  // A toy chest, a plant and a round rug.
  box(group, [0.9, 0.55, 0.7], material("#c0392b"), 1.6, 0.28, 7.5);
  box(group, [0.95, 0.1, 0.75], material("#a93226"), 1.6, 0.6, 7.5);
  part(group, new CylinderGeometry(0.25, 0.2, 0.45, 14), material("#b5651d"), 12.5, 0.22, 9.4);
  part(group, roughen(new IcosahedronGeometry(0.42, 2), 0.4, "soft"), material("#3d7f30"), 12.5, 0.75, 9.4).scale.y = 1.2;
  disc(new CircleGeometry(1.9, 40), "#2a8a8a", 7, 0.008, 5.8);
  disc(new RingGeometry(1.3, 1.55, 40), "#f4c542", 7, 0.012, 5.8);

  // Sophie's bed.
  const cushion = part(group, new TorusGeometry(0.42, 0.14, 10, 24), material("#8e6bbf", { roughness: 1 }), 4.6, 0.12, 2.4);
  cushion.rotation.x = Math.PI / 2;
  disc(new CircleGeometry(0.4, 24), "#c9b6e8", 4.6, 0.06, 2.4);
  bake(group);
  return view;

  function disc(shape: CircleGeometry | RingGeometry, css: string, x: number, y: number, z: number) {
    const mesh = new Mesh(shape, material(css, { roughness: 1 }));
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, y, z);
    mesh.receiveShadow = true;
    group.add(mesh);
  }
}

const swordPoster = () =>
  painted(256, 320, (g) => {
    g.fillStyle = "#1f4f8f";
    g.fillRect(0, 0, 256, 320);
    g.fillStyle = "#e8eef5";
    g.beginPath();
    g.moveTo(128, 40);
    g.lineTo(150, 200);
    g.lineTo(106, 200);
    g.fill();
    g.fillStyle = "#7a4a22";
    g.fillRect(118, 200, 20, 50);
    g.fillStyle = "#f4c542";
    g.fillRect(90, 195, 76, 12);
  });
