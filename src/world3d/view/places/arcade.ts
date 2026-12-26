// The arcade: neon on dark walls, a bright carpet, and machines. The big
// blue one plays Paddle Ball by itself.

import {
  BoxGeometry,
  ConeGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  SphereGeometry,
  type BufferGeometry,
  type CanvasTexture,
} from "three";
import type { Place } from "../../rules";
import { box, color, many, material, painted, part, shadowed, type Placed } from "../make";
import { neonSign, neonTexture } from "../neon";
import type { PlaceView } from "../types";
import { drawRoom, tiled } from "./room";

const NEON = ["#ff3fa4", "#3fe0ff", "#ffe14a", "#7cff5a"];

interface Cabinet {
  readonly x: number;
  readonly z: number;
  readonly turn: number;
  readonly size: number;
  readonly body: string;
  readonly name: string;
  readonly neon: string;
  /** The colours of its screen, top and bottom. */
  readonly screen: readonly [string, string];
}

const EAST = Math.PI / 2;
const cabinet = (x: number, z: number, turn: number, body: string, name: string, neon: string, screen: readonly [string, string], size = 1): Cabinet => ({
  x,
  z,
  turn,
  size,
  body,
  name,
  neon,
  screen,
});
const PADDLE_BALL = cabinet(7, 1.75, 0, "#2f3fd8", "PADDLE BALL", NEON[1], ["#000", "#000"], 1.15);
/** Only for show. */
const OTHERS: readonly Cabinet[] = [
  cabinet(3.2, 1.75, 0, "#d8302f", "SPACE", NEON[2], ["#2b1a6b", "#ff6a3f"]),
  cabinet(4.4, 1.75, 0, "#2f9e5a", "SNAKE", NEON[3], ["#0b3a2a", "#7cff5a"]),
  cabinet(9.6, 1.75, 0, "#8e44ad", "BLOCKS", NEON[0], ["#3a0b4a", "#ff3fa4"]),
  cabinet(10.8, 1.75, 0, "#e67e22", "RACER", NEON[1], ["#0b2a4a", "#3fe0ff"]),
  cabinet(1.75, 4.4, EAST, "#d8302f", "MAZE", NEON[2], ["#1a1a1a", "#ffe14a"]),
  cabinet(1.75, 5.8, EAST, "#2f6fd0", "ROCKS", NEON[1], ["#002a3a", "#3fe0ff"]),
  cabinet(12.25, 4.4, -EAST, "#f4c542", "DANCE", NEON[0], ["#1a0b3a", "#ff3fa4"]),
];

export function drawArcade(place: Place): PlaceView {
  const view = drawRoom(place, {
    backWall: "#24123d",
    sideWalls: "#1c1030",
    floor: carpet(),
    lamp: { color: "#c9a0ff", brightness: 0.9 },
    haze: "#0b0614",
  });
  const { group } = view;
  neonSign(group, "ARCADE", NEON[0], 3.2, 0.6, 7, 2.4, 1.03);
  neonTube(group, NEON[1], 12, 7, 1.04, 0);
  neonTube(group, NEON[0], 9, 1.02, 5.5, EAST);
  neonTube(group, NEON[3], 9, 12.98, 5.5, -EAST);

  const screen = livePaddleBall();
  drawCabinets(group, [PADDLE_BALL, ...OTHERS], screen.texture);
  group.add(clawMachine(12.1, 6.6, -EAST));
  const table = hockeyTable();
  group.add(table.group);
  // A counter for tokens.
  box(group, [1.4, 0.9, 0.5], material("#3fe0ff", { roughness: 0.5, emissive: color("#0b4a5a") }), 3.8, 0.45, 8.6);

  return {
    ...view,
    animate({ seconds, time, calm }) {
      if (calm) return;
      screen.play(seconds);
      table.play(time);
    },
  };
}

/** Squiggles in neon colours on dark purple. */
function carpet(): CanvasTexture {
  const texture = painted(128, 128, (g) => {
    g.fillStyle = "#1a1030";
    g.fillRect(0, 0, 128, 128);
    g.lineWidth = 3;
    for (let i = 0; i < 26; i++) {
      const x = (i * 53) % 128;
      const y = (i * 37) % 128;
      g.strokeStyle = NEON[i % 4];
      g.beginPath();
      if (i % 3 === 0) g.arc(x, y, 6, 0, Math.PI * 2);
      else if (i % 3 === 1) {
        g.moveTo(x - 7, y);
        g.lineTo(x, y - 7);
        g.lineTo(x + 7, y);
      } else {
        g.moveTo(x - 6, y - 6);
        g.lineTo(x + 6, y + 6);
        g.moveTo(x + 6, y - 6);
        g.lineTo(x - 6, y + 6);
      }
      g.stroke();
    }
  });
  return tiled(texture, 5, 4);
}

/** A thin line of light along a wall. */
function neonTube(group: Group, css: string, length: number, x: number, z: number, turn: number) {
  const tube = new Mesh(new PlaneGeometry(length, 0.05), new MeshBasicMaterial({ color: color(css) }));
  tube.position.set(x, 2.05, z);
  tube.rotation.y = turn;
  group.add(tube);
}

/** Every cabinet, drawn a part at a time. The first one's screen is live. */
function drawCabinets(group: Group, cabinets: readonly Cabinet[], live: CanvasTexture) {
  const parts = (shape: BufferGeometry, look: MeshStandardMaterial, css: (c: Cabinet) => string) =>
    group.add(
      shadowed(
        many(
          shape,
          look,
          cabinets.map((c): Placed => ({ x: c.x, y: 0, z: c.z, turn: c.turn, size: [c.size, c.size, c.size], color: color(css(c)) })),
        ),
      ),
    );
  const shiny = material("#fff", { roughness: 0.5 });
  parts(new BoxGeometry(0.8, 1.1, 0.7).translate(0, 0.55, 0), shiny, (c) => c.body);
  parts(new BoxGeometry(0.8, 0.8, 0.45).translate(0, 1.5, -0.12), shiny, (c) => c.body);
  parts(new BoxGeometry(0.8, 0.08, 0.35).rotateX(0.35).translate(0, 1.12, 0.22), shiny, () => "#222");
  parts(new CylinderGeometry(0.02, 0.02, 0.12, 6).translate(-0.15, 1.2, 0.25), shiny, () => "#333");
  parts(new SphereGeometry(0.045, 8, 6).translate(-0.15, 1.27, 0.25), shiny, () => "#e74c3c");
  parts(new CylinderGeometry(0.04, 0.04, 0.03, 10).translate(0.08, 1.18, 0.24), shiny, () => NEON[1]);
  parts(new CylinderGeometry(0.04, 0.04, 0.03, 10).translate(0.21, 1.18, 0.24), shiny, () => NEON[2]);

  const glass = new PlaneGeometry(0.62, 0.5).rotateX(-0.18).translate(0, 1.46, 0.12);
  const top = new PlaneGeometry(0.78, 0.2).translate(0, 1.98, 0.12);
  cabinets.forEach((c, i) => {
    const front = new Group();
    front.position.set(c.x, 0, c.z);
    front.rotation.y = c.turn;
    front.scale.setScalar(c.size);
    front.add(
      new Mesh(glass, new MeshBasicMaterial({ map: i === 0 ? live : stillScreen(c.screen) })),
      new Mesh(top, new MeshBasicMaterial({ map: neonTexture(c.name, c.neon, 256, 66) })),
    );
    group.add(front);
  });
}

/** An air hockey table, whose puck slides about by itself. */
function hockeyTable() {
  const group = new Group();
  group.position.set(4.8, 0, 5.6);
  const blue = material("#2f3fd8", { roughness: 0.5 });
  const legs = material("#222", { metalness: 0.5, roughness: 0.4 });
  box(group, [1.2, 0.5, 2.1], blue, 0, 0.55, 0);
  const top = new Mesh(new PlaneGeometry(1.06, 1.96), new MeshStandardMaterial({ map: rink(), roughness: 0.25 }));
  top.rotation.x = -Math.PI / 2;
  top.position.y = 0.81;
  group.add(top);
  for (const side of [-1, 1]) {
    box(group, [0.07, 0.08, 2.1], blue, side * 0.565, 0.84, 0);
    box(group, [1.2, 0.08, 0.07], blue, 0, 0.84, side * 1.03);
    for (const end of [-0.9, 0.9]) box(group, [0.08, 0.3, 0.08], legs, side * 0.5, 0.15, end);
  }
  const puck = part(group, new CylinderGeometry(0.045, 0.045, 0.02, 16), material("#1a1a1a"), 0, 0.82, 0);
  const round = new CylinderGeometry(0.07, 0.07, 0.05, 16);
  const knob = new CylinderGeometry(0.03, 0.03, 0.07, 10);
  const mallets = [
    ["#3f8fd6", 0.7],
    ["#e74c3c", -0.7],
  ].map(([css, z]) => {
    const look = material(css as string);
    const mallet = part(group, round, look, 0, 0.84, z as number);
    part(mallet, knob, look, 0, 0.05, 0);
    return mallet;
  });
  neonSign(group, "HOCKEY", NEON[1], 0.9, 0.24, 0, 0.55, 1.06);
  return {
    group,
    play(time: number) {
      const x = Math.sin(time * 2.1) * 0.4;
      puck.position.x = x;
      puck.position.z = Math.sin(time * 1.3) * 0.8;
      mallets[0].position.x = x * 0.8;
      mallets[1].position.x = x * 0.7;
    },
  };
}

/** The top of the table. */
const rink = () =>
  painted(128, 224, (g) => {
    const arc = (y: number, radius: number, from: number, to: number) => {
      g.beginPath();
      g.arc(64, y, radius, from, to);
      g.stroke();
    };
    g.fillStyle = "#dff3ff";
    g.fillRect(0, 0, 128, 224);
    g.lineWidth = 3;
    g.strokeStyle = "#e74c3c";
    g.beginPath();
    g.moveTo(0, 112);
    g.lineTo(128, 112);
    g.stroke();
    arc(112, 22, 0, Math.PI * 2);
    g.strokeStyle = "#3f8fd6";
    arc(0, 32, 0, Math.PI);
    arc(224, 32, Math.PI, Math.PI * 2);
    g.fillStyle = "#1a1030";
    g.fillRect(40, 0, 48, 5);
    g.fillRect(40, 219, 48, 5);
  });

/** Pink, with a glass box full of prizes. */
function clawMachine(x: number, z: number, turn: number): Group {
  const machine = new Group();
  machine.position.set(x, 0, z);
  machine.rotation.y = turn;
  const pink = material(NEON[0], { roughness: 0.5 });
  const steel = material("#ccc", { metalness: 0.8 });
  box(machine, [0.95, 0.8, 0.95], pink, 0, 0.4, 0);
  box(machine, [0.95, 0.12, 0.95], pink, 0, 1.76, 0);
  const balls = Array.from({ length: 7 }, (_, i): Placed => ({
    x: -0.28 + (i % 3) * 0.28,
    y: 0.9 + Math.floor(i / 3) * 0.12,
    z: -0.25 + ((i * 2) % 3) * 0.25,
    size: [1, 1, 1],
    color: color(["#f4c542", "#3fe0ff", "#7cff5a", "#e74c3c", "#fff"][i % 5]),
  }));
  machine.add(shadowed(many(new SphereGeometry(0.11, 10, 8), material("#fff", { roughness: 0.6 }), balls)));
  part(machine, new CylinderGeometry(0.01, 0.01, 0.35, 5), steel, 0, 1.52, 0);
  part(machine, new ConeGeometry(0.09, 0.12, 4), steel, 0, 1.3, 0);
  const glass = new Mesh(new BoxGeometry(0.9, 0.9, 0.9), material("#cfe8ff", { transparent: true, opacity: 0.22, roughness: 0.05 }));
  glass.position.y = 1.25;
  machine.add(glass);
  box(machine, [0.95, 0.3, 0.05], material("#1a0d2a"), 0, 1.98, 0.47);
  neonSign(machine, "CLAW", NEON[0], 0.9, 0.26, 0, 1.98, 0.5);
  return machine;
}

function stillScreen([above, below]: readonly [string, string]): CanvasTexture {
  return painted(64, 48, (g) => {
    const sky = g.createLinearGradient(0, 0, 0, 48);
    sky.addColorStop(0, above);
    sky.addColorStop(1, below);
    g.fillStyle = sky;
    g.fillRect(0, 0, 64, 48);
    g.fillStyle = "#fff";
    for (let i = 0; i < 5; i++) g.fillRect((i * 23) % 60, (i * 17) % 44, 4, 4);
  });
}

/** A little game of Paddle Ball that never ends, 30 times a second. */
function livePaddleBall() {
  const ball = { x: 64, y: 48, vx: 70, vy: 45 };
  const paddles = [48, 48];
  let waited = 0;
  const paint = (g: CanvasRenderingContext2D) => {
    g.fillStyle = "#000";
    g.fillRect(0, 0, 128, 96);
    g.fillStyle = "#fff";
    for (let y = 2; y < 96; y += 8) g.fillRect(63, y, 2, 4);
    g.fillRect(4, paddles[0] - 10, 4, 20);
    g.fillRect(120, paddles[1] - 10, 4, 20);
    g.fillRect(ball.x - 2, ball.y - 2, 4, 4);
  };
  const texture = painted(128, 96, paint);
  const g = (texture.image as HTMLCanvasElement).getContext("2d")!;
  return {
    texture,
    play(seconds: number) {
      waited += seconds;
      if (waited < 1 / 30) return;
      const passed = Math.min(waited, 0.1);
      waited = 0;
      ball.x += ball.vx * passed;
      ball.y += ball.vy * passed;
      if (ball.y < 4 || ball.y > 92) {
        ball.vy *= -1;
        ball.y = Math.max(4, Math.min(92, ball.y));
      }
      [4, 3.4].forEach((quick, i) => (paddles[i] += (ball.y - paddles[i]) * Math.min(1, passed * quick)));
      if (ball.x < 10 || ball.x > 118) {
        ball.vx *= -1;
        ball.x = Math.max(10, Math.min(118, ball.x));
      }
      paint(g);
      texture.needsUpdate = true;
    },
  };
}
