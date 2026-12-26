// The can booth: a counter under a striped awning, the pyramid of cans, the
// balls, and the arrow that shows where Leo throws.

import {
  BoxGeometry,
  CircleGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  SphereGeometry,
} from "three";
import { strings3d } from "../../../text/world3d";
import { aimOf, BALL_RADIUS, BALLS, CAN_HEIGHT, CAN_RADIUS, canToss, PILED_CANS, SHELF, THROW_FROM, type Cans } from "../../rules/cans";
import { color, material, painted, part, shadowed, signLines, signTexture } from "../make";
import type { Pile } from "../pile";
import { hangPicture, tiled } from "../places/room";
import type { Frame } from "../types";
import { stripes } from "./stripes";

const RED = "#e74c3c";
const BALL_COLORS = ["#ffffff", "#f4c542", "#2f9e5a"];
/** How fast each can turns over in the air, in radians a second. */
const SPINS = [6, -5, 4, -6.5, 5.5, -4.5];

export function drawBooth(group: Group, pile: Pile): void {
  const { x, z, width, depth, height } = SHELF;
  pile.box([width, height, depth], "#ffffff", x, height / 2, z);
  const skirt = new MeshStandardMaterial({ map: tiled(stripes(RED, "#ffffff", 8), 3, 1), roughness: 0.8 });
  part(group, new PlaneGeometry(width, height), skirt, x, height / 2, z + depth / 2 + 0.01).castShadow = false;
  for (const side of [-1, 1]) pile.box([0.1, 2.3, 0.1], RED, x + side * 1.65, 1.15, z + 0.25);
  const cloth = new MeshStandardMaterial({ map: tiled(stripes(RED, "#ffffff", 10), 2, 1), roughness: 0.8 });
  part(group, new BoxGeometry(3.6, 0.06, 0.9), cloth, x, 2.35, z - 0.15).rotation.x = 0.25;
  // On the front of the counter, since the awning hides the wall.
  hangPicture(group, signTexture(signLines(strings3d.fair.cans), RED, "#ffffff", 512, 150), 2.2, 0.64, x, 0.48, z + depth / 2 + 0.03);

  // The line he throws from, and a bucket of balls.
  pile.add(new PlaneGeometry(2.4, 0.1), "#ffffff", x, 0.008, THROW_FROM.z - 0.45, { turn: [-Math.PI / 2, 0, 0] });
  const bucketX = THROW_FROM.x + 1.1;
  part(group, new CylinderGeometry(0.22, 0.17, 0.32, 14, 1, true), material("#3f8fd6", { metalness: 0.3, side: DoubleSide }), bucketX, 0.16, THROW_FROM.z);
  BALL_COLORS.forEach((css, i) =>
    pile.add(new SphereGeometry(BALL_RADIUS, 12, 10), css, bucketX + Math.sin(i * 2.1) * 0.08, 0.3, THROW_FROM.z + Math.cos(i * 2.1) * 0.08),
  );
}

/** What moves in the game. Between games the cans stand in their pyramid. */
export function drawCans(group: Group): (game: Cans | null, frame: Frame) => void {
  const steel = material("#c9ccd0", { metalness: 0.8, roughness: 0.3 });
  const label = new MeshStandardMaterial({ map: canLabel(), roughness: 0.35, metalness: 0.5 });
  const mesh = shadowed(new InstancedMesh(new CylinderGeometry(CAN_RADIUS, CAN_RADIUS, CAN_HEIGHT, 16), label, PILED_CANS.length));
  (mesh as Mesh).material = [label, steel, steel];
  mesh.frustumCulled = false;
  group.add(mesh);
  const one = new Object3D();
  const turned = PILED_CANS.map(() => 0);

  const ballShape = new SphereGeometry(BALL_RADIUS, 12, 10);
  const balls = BALL_COLORS.slice(0, BALLS).map((css) => {
    const ball = part(group, ballShape, material(css, { roughness: 0.5 }), 0, 0, 0);
    ball.visible = false;
    return ball;
  });

  const arrow = new Group();
  const glow = new MeshBasicMaterial({ color: color("#ffd34d"), transparent: true, opacity: 0.9, depthWrite: false });
  const shaft = new Mesh(new PlaneGeometry(0.14, 1.4), glow);
  shaft.rotation.x = -Math.PI / 2;
  shaft.position.set(0, 0.03, 0.9);
  const tip = new Mesh(new CircleGeometry(0.2, 3), glow);
  tip.rotation.set(-Math.PI / 2, 0, Math.PI * 1.5);
  tip.position.set(0, 0.03, 1.65);
  arrow.add(shaft, tip);
  arrow.position.set(THROW_FROM.x, 0, THROW_FROM.z);
  group.add(arrow);

  let shown: Cans["cans"] | undefined;
  return (game, { seconds }) => {
    const cans = game?.cans ?? PILED_CANS;
    if (cans !== shown) {
      shown = cans;
      cans.forEach((can, i) => {
        turned[i] = can.mood === "flying" ? turned[i] + SPINS[i] * seconds : 0;
        one.position.set(can.x, can.height, can.z);
        if (can.mood === "lying") one.rotation.set(Math.PI / 2, 0, i * 1.1);
        else one.rotation.set(turned[i], i * 0.7, turned[i] * 0.6);
        one.updateMatrix();
        mesh.setMatrixAt(i, one.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    }
    for (const ball of balls) ball.visible = false;
    for (const toss of game?.tosses ?? []) {
      balls[toss.ball].visible = true;
      balls[toss.ball].position.set(toss.x, toss.height, toss.z);
    }
    arrow.visible = game !== null && canToss(game);
    if (game) arrow.rotation.y = aimOf(game);
  };
}

/** Red, with a white band and gold spots. */
const canLabel = () =>
  painted(128, 64, (g) => {
    g.fillStyle = "#d23a3a";
    g.fillRect(0, 0, 128, 64);
    g.fillStyle = "#ffffff";
    g.fillRect(0, 26, 128, 12);
    g.fillStyle = "#f4c542";
    for (let i = 0; i < 4; i++) {
      g.beginPath();
      g.arc(16 + i * 32, 20, 6, 0, 7);
      g.fill();
    }
  });
