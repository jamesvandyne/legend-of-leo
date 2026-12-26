// The playground in the park. The rides move as rules/rides.ts says while
// someone is on them, and come to rest by themselves after.

import { ConeGeometry, CylinderGeometry, Group, SphereGeometry } from "three";
import { MERRY, SANDBOX, SEESAW, SLIDE, SWINGS } from "../rules/places/playground";
import { merryTurn, seesawTilt, swingAngle } from "../rules/rides";
import type { Height } from "./land";
import { createPile, type Pile } from "./pile";
import type { Frame } from "./types";

const RED = "#e74c3c";
const YELLOW = "#f4c542";
const BLUE = "#3f8fd6";
const GREEN = "#4caf50";
const METAL = "#9aa3ab";
const WOOD = "#a0703f";
const SAND = "#e8d49a";
const FINISH = { roughness: 0.5 };

/** How quickly the swings and the seesaw come to rest. */
const SWING_FADE = 1.5;
const SEESAW_FADE = 2;
/** How fast the merry-go-round turns with nobody on it. */
const IDLE_TURN = 0.3;
const QUARTER = Math.PI / 2;

export function drawPlayground(height: Height): { group: Group; animate(frame: Frame): void } {
  const group = new Group();
  const still = createPile();
  const at = (x: number, z: number) => still.at(x, height(x, z), z);
  drawSlide(at(SLIDE.top.x, SLIDE.z));
  drawSwingFrame(at((SWINGS.x[0] + SWINGS.x[1]) / 2, SWINGS.z));
  at(SEESAW.x, SEESAW.z).add(new CylinderGeometry(0.12, 0.28, 0.42, 4), YELLOW, 0, 0.21, 0, { turn: [0, Math.PI / 4, 0] });
  at(MERRY.x, MERRY.z).add(new CylinderGeometry(0.14, 0.18, 0.25, 10), METAL, 0, 0.12, 0);
  drawSandbox(at(SANDBOX.x, SANDBOX.z));
  group.add(still.mesh(FINISH));

  /** A part that turns around a spot. */
  const turning = (x: number, up: number, z: number, draw: (pile: Pile) => void) => {
    const joint = new Group();
    const pile = createPile();
    draw(pile);
    joint.add(pile.mesh(FINISH));
    joint.position.set(x, height(x, z) + up, z);
    group.add(joint);
    return joint;
  };
  const swings = SWINGS.x.map((x) => turning(x, SWINGS.bar, SWINGS.z, drawSwing));
  const board = turning(SEESAW.x, SEESAW.height, SEESAW.z, drawBoard);
  const disc = turning(MERRY.x, MERRY.height - 0.04, MERRY.z, drawDisc);

  const angles = [0, 0];
  let tilt = 0;
  /** How far the merry-go-round is ahead of where the rules have it. Its
   *  quarters are alike, so whole ones make no difference to a rider. */
  let turn = 0;
  let ahead = 0;

  return {
    group,
    animate({ state: { ride, sophieRide }, seconds, time, calm }) {
      const now = calm ? 0 : time;
      const times = [ride?.kind === "swing" ? ride.time : null, sophieRide?.kind === "swing" ? sophieRide.time : null];
      swings.forEach((swing, i) => {
        const ridden = times[i];
        angles[i] = ridden === null ? angles[i] * Math.max(0, 1 - seconds * SWING_FADE) : swingAngle(i ? "sophie" : "leo", ridden);
        const sway = ridden === null ? Math.sin(now * (i ? 1.3 : 1.1)) * 0.05 : 0;
        swing.rotation.x = -angles[i] + sway;
      });

      if (ride?.kind === "seesaw") tilt = seesawTilt(ride.time);
      else tilt += (Math.sin(now * 0.6) * 0.05 - tilt) * Math.min(1, seconds * SEESAW_FADE);
      board.rotation.z = tilt;

      if (ride?.kind === "merry") {
        const next = merryTurn(ride.time);
        // He has just got on, so it starts again from 0.
        if (next < turn) ahead += turn;
        turn = next;
        ahead += (Math.round(ahead / QUARTER) * QUARTER - ahead) * Math.min(1, seconds * 8);
      } else if (!calm) ahead += seconds * IDLE_TURN;
      disc.rotation.y = turn + ahead;
    },
  };
}

/** Around the platform: a ladder to its west, and the chute to its east. */
function drawSlide(pile: Pile): void {
  for (const x of [-0.3, 0.3]) for (const z of [-0.3, 0.3]) pile.add(new CylinderGeometry(0.05, 0.05, 2, 10), BLUE, x, 1, z);
  pile.box([0.75, 0.08, 0.75], YELLOW, 0, 1.35, 0);
  pile.add(new ConeGeometry(0.6, 0.45, 4), RED, 0, 2.22, 0, { turn: [0, Math.PI / 4, 0] });
  for (const z of [-0.25, 0.25]) pile.box([0.05, 1.4, 0.05], YELLOW, -0.45, 0.7, z);
  for (let i = 0; i < 5; i++) pile.box([0.05, 0.05, 0.5], YELLOW, -0.45, 0.22 + i * 0.27, 0);
  const { x, height, length, slope } = SLIDE.chute;
  const middle = x - SLIDE.top.x;
  const along = { turn: [0, 0, -slope] } as const;
  pile.box([length, 0.06, 0.55], RED, middle, height, 0, along);
  for (const z of [-0.27, 0.27]) pile.box([length, 0.16, 0.05], RED, middle + Math.sin(slope) * 0.08, height + Math.cos(slope) * 0.08, z, along);
}

function drawSwingFrame(pile: Pile): void {
  for (const x of [-1.25, 1.25])
    for (const side of [-1, 1]) pile.add(new CylinderGeometry(0.05, 0.05, 2.25, 8), GREEN, x, 1.05, side * 0.25, { turn: [-side * 0.225, 0, 0] });
  pile.add(new CylinderGeometry(0.05, 0.05, 2.6, 8), GREEN, 0, SWINGS.bar, 0, { turn: [0, 0, QUARTER] });
}

function drawSwing(pile: Pile): void {
  for (const x of [-0.17, 0.17]) pile.add(new CylinderGeometry(0.012, 0.012, SWINGS.rope, 5), METAL, x, -SWINGS.rope / 2, 0);
  pile.box([0.42, 0.05, 0.22], BLUE, 0, -SWINGS.rope, 0);
}

function drawBoard(pile: Pile): void {
  pile.box([2.5, 0.07, 0.28], RED, 0, 0, 0);
  for (const side of [-1, 1]) {
    pile.box([0.06, 0.25, 0.06], METAL, side * 0.93, 0.14, 0);
    pile.box([0.05, 0.05, 0.32], METAL, side * 0.93, 0.27, 0);
    pile.box([0.3, 0.05, 0.3], BLUE, side * SEESAW.arm, 0.04, 0);
  }
}

function drawDisc(pile: Pile): void {
  [RED, YELLOW, BLUE, GREEN].forEach((css, i) =>
    pile.add(new CylinderGeometry(MERRY.radius, MERRY.radius, 0.08, 24, 1, false, i * QUARTER, QUARTER), css, 0, 0, 0),
  );
  pile.add(new CylinderGeometry(0.05, 0.05, 0.8, 10), METAL, 0, 0.4, 0);
  for (let i = 0; i < 4; i++) {
    const way = (i + 0.5) * QUARTER;
    pile.add(new CylinderGeometry(0.025, 0.025, 0.6, 6), METAL, Math.sin(way) * 0.75, 0.3, Math.cos(way) * 0.75);
    pile.add(new CylinderGeometry(0.02, 0.02, 0.85, 6), METAL, Math.sin(way) * 0.38, 0.78, Math.cos(way) * 0.38, { turn: [0, way, QUARTER - 0.55] });
  }
}

/** Sand in a wooden frame, with a bucket and a spade. */
function drawSandbox(pile: Pile): void {
  for (const z of [-0.95, 0.95]) pile.box([2.9, 0.18, 0.1], WOOD, 0, 0.09, z);
  for (const x of [-1.45, 1.45]) pile.box([0.1, 0.18, 2], WOOD, x, 0.09, 0);
  pile.box([2.8, 0.06, 1.8], SAND, 0, 0.05, 0);
  pile.add(new SphereGeometry(0.22, 12, 8, 0, Math.PI * 2, 0, QUARTER), SAND, -0.5, 0.08, -0.2);
  pile.add(new CylinderGeometry(0.13, 0.1, 0.2, 12), RED, 0.6, 0.18, 0.2);
  pile.box([0.06, 0.03, 0.35], BLUE, 0.95, 0.12, -0.3);
}
