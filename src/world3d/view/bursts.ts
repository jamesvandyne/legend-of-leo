// Bits that fly up when something is hit, breaks or splashes.

import { BoxGeometry, Color, Group, InstancedMesh, MeshStandardMaterial, Object3D } from "three";
import type { FoeKind, Stance, World3dEvent } from "../rules";
import { PILED_CANS, SHELF } from "../rules/cans";
import { color, shadowed } from "./make";
import type { Layer } from "./types";

/** The most bits at once. The oldest make way for new ones. */
const MOST = 160;
const GRAVITY = 9;

export interface Burst {
  readonly x: number;
  readonly z: number;
  /** Above the ground. */
  readonly up: number;
  readonly colors: readonly string[];
  readonly count: number;
  /** How far they fly. */
  readonly speed: number;
}

const FOE_COLORS: Readonly<Record<FoeKind, readonly string[]>> = {
  slime: ["#7fe07a", "#c8ffb8", "#ffffff"],
  thornling: ["#a9764d", "#3f9b3c", "#ffffff"],
  dokka: ["#2f6fd8", "#b8262a", "#ffffff"],
  slimeKing: ["#6fd84a", "#f2d43a", "#ffffff", "#a6f07a"],
  scorpion: ["#9a3f1c", "#5a2410", "#ffffff"],
  cactling: ["#4a8a3e", "#ff5e8a", "#ffffff"],
  sandSlime: ["#e0b45a", "#f2d9a8", "#ffffff"],
  cobra: ["#d6cdb2", "#2b2724", "#f3ead2", "#ffffff"],
};

const DROPS = ["#bfe6ff", "#ffffff", "#6fb8ee"];

/** The bits that go with an event, if any. */
function burstFor(event: World3dEvent, leo: Stance): Burst | null {
  switch (event.type) {
    case "landed":
      return { x: leo.x, z: leo.z, up: 0.08, colors: ["#9a7448", "#c9a878", "#6e8f45"], count: 8, speed: 1.6 };
    case "foeHit":
      return { ...event.at, up: 0.4, colors: ["#ffffff", "#ffe38a"], count: 6, speed: 2.5 };
    case "foeBeaten":
      return { ...event.at, up: 0.4, colors: FOE_COLORS[event.kind], count: 16, speed: 3 };
    case "bossBeaten":
      return { ...event.at, up: 1.2, colors: FOE_COLORS[event.kind], count: 40, speed: 5 };
    case "foeDid":
      if (event.did === "lands") return { ...event.at, up: 0.2, colors: FOE_COLORS[event.kind], count: 24, speed: 4 };
      if (event.did === "digs") return { ...event.at, up: 0.2, colors: ["#e0b45a", "#c9a06a", "#f2d9a8"], count: 3, speed: 2.5 };
      if (event.did === "bonks") return { ...event.at, up: 0.4, colors: ["#cfd2d6", "#ffffff"], count: 6, speed: 1.5 };
      return null;
    case "splat":
      return { ...event.at, up: 0.25, colors: ["#6fd84a", "#a6f07a", "#3f8f2a"], count: 10, speed: 1.8 };
    case "clang":
      // Off the middle of the shield.
      return { x: leo.x + Math.sin(leo.face) * 0.35, z: leo.z + Math.cos(leo.face) * 0.35, up: 0.7, colors: ["#ffffff", "#ffe38a"], count: 6, speed: 2 };
    case "slimeWhacked":
      return { ...event.at, up: 0.45, colors: event.gold ? ["#ffe48a", "#ffffff", "#f4c542"] : FOE_COLORS.slime, count: 10, speed: 2.4 };
    case "fairOver":
      if (event.result.game !== "cans" || event.result.down < PILED_CANS.length) return null;
      return { x: SHELF.x, z: SHELF.z - 0.3, up: 1.6, colors: ["#f4c542", "#e74c3c", "#3f8fd6", "#ffffff"], count: 30, speed: 4 };
    case "bushCut":
      return { ...event.at, up: 0.3, colors: ["#3d8f3a", "#6cc455", "#2b6b2b"], count: 14, speed: 2.8 };
    case "rockBroke":
      return { ...event.at, up: event.height, colors: ["#8d9296", "#b9bcb6", "#5f6468"], count: 10, speed: 2.2 };
    case "swam":
      return { x: leo.x, z: leo.z, up: event.in ? 0.4 : 0.1, colors: DROPS, count: event.in ? 14 : 8, speed: event.in ? 2.2 : 1.4 };
    case "splash":
      return { ...event.at, up: 0.4, colors: DROPS, count: 10, speed: 1.5 };
    case "biteOver":
      return event.end === "blocked" ? { x: leo.x, z: leo.z, up: 1, colors: ["#ffe14a", "#ffffff"], count: 12, speed: 2.5 } : null;
    case "mounted":
      return { ...event.at, up: 2, colors: ["#ff7aa2", "#ffb3c8", "#ffffff"], count: 10, speed: 1.6 };
    case "weedBumped":
      return { ...event.at, up: 0.4, colors: ["#c9a06a", "#a07a46"], count: 6, speed: 1.2 };
    default:
      return null;
  }
}

interface Bit {
  readonly at: [number, number, number];
  readonly speed: [number, number, number];
  spin: number;
  left: number;
  readonly color: Color;
}

export function drawBursts(): Layer {
  const group = new Group();
  const mesh = shadowed(new InstancedMesh(new BoxGeometry(0.07, 0.07, 0.07), new MeshStandardMaterial({ roughness: 0.6 }), MOST));
  mesh.frustumCulled = false;
  // So the shader knows from the start that each bit has its own colour.
  mesh.setColorAt(0, new Color());
  mesh.count = 0;
  group.add(mesh);
  const palette = new Map<string, Color>();
  const paint = (css: string) => {
    const known = palette.get(css) ?? color(css).multiplyScalar(1.25);
    palette.set(css, known);
    return known;
  };
  let bits: Bit[] = [];
  let place = "";
  const one = new Object3D();
  return {
    group,
    draw({ state, events, seconds, height }) {
      if (place !== state.place.id) bits = [];
      place = state.place.id;
      for (const event of events) {
        const burst = burstFor(event, state.leo);
        if (!burst) continue;
        const y = height(burst.x, burst.z) + burst.up;
        for (let i = 0; i < burst.count; i++) {
          const way = Math.random() * 2 * Math.PI;
          const speed = burst.speed * (0.4 + Math.random());
          bits.push({
            at: [burst.x, y, burst.z],
            speed: [Math.cos(way) * speed, 2 + Math.random() * 2.5, Math.sin(way) * speed],
            spin: 0,
            left: 0.5 + Math.random() * 0.4,
            color: paint(burst.colors[i % burst.colors.length]),
          });
        }
      }
      for (const bit of bits) {
        bit.left -= seconds;
        bit.spin += seconds * 7;
        bit.speed[1] -= GRAVITY * seconds;
        bit.at.forEach((_, i) => (bit.at[i] += bit.speed[i] * seconds));
        bit.at[1] = Math.max(height(bit.at[0], bit.at[2]) + 0.04, bit.at[1]);
      }
      bits = bits.filter((b) => b.left > 0).slice(-MOST);
      mesh.count = bits.length;
      group.visible = bits.length > 0;
      if (!bits.length) return;
      bits.forEach((bit, i) => {
        one.position.set(...bit.at);
        one.rotation.set(bit.spin, bit.spin * 0.8, 0);
        one.updateMatrix();
        mesh.setMatrixAt(i, one.matrix);
        mesh.setColorAt(i, bit.color);
      });
      mesh.instanceMatrix.needsUpdate = true;
      mesh.instanceColor!.needsUpdate = true;
    },
  };
}
