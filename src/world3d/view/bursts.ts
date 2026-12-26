// Bits that fly up when something is hit, breaks or splashes.

import { BoxGeometry, Color, Group, InstancedMesh, MeshStandardMaterial, Object3D } from "three";
import type { FoeKind, World3dEvent } from "../rules";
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
};

/** The bits that go with an event, if any. */
function burstFor(event: World3dEvent, leo: { x: number; z: number }): Burst | null {
  switch (event.type) {
    case "landed":
      return { ...leo, up: 0.08, colors: ["#9a7448", "#c9a878", "#6e8f45"], count: 8, speed: 1.6 };
    case "foeHit":
      return { ...event.at, up: 0.4, colors: ["#ffffff", "#ffe38a"], count: 6, speed: 2.5 };
    case "foeBeaten":
      return { ...event.at, up: 0.4, colors: FOE_COLORS[event.kind], count: 16, speed: 3 };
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
