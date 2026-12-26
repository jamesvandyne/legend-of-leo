// Little bits that fly up and fall, when something pops up or breaks.

import { BoxGeometry, Color, InstancedMesh, Matrix4 } from "three";
import { color, material } from "./make";

const MOST = 48;
const FALL = 9;

interface Bit {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  /** Seconds left. */
  left: number;
}

export interface Puffs {
  readonly mesh: InstancedMesh;
  /** Throw up some bits, of these CSS colours in turn. */
  puff(x: number, y: number, z: number, colors: readonly string[], count: number, speed: number): void;
  animate(seconds: number): void;
}

export function createPuffs(): Puffs {
  const mesh = new InstancedMesh(new BoxGeometry(0.07, 0.07, 0.07), material("#ffffff"), MOST);
  mesh.frustumCulled = false;
  mesh.castShadow = true;
  // This makes room for every bit's colour, so it goes before the count.
  mesh.setColorAt(0, new Color());
  mesh.count = 0;
  const place = new Matrix4();
  const paints = new Map<string, Color>();
  let bits: (Bit & { paint: Color })[] = [];
  return {
    mesh,
    puff(x, y, z, colors, count, speed) {
      for (let i = 0; i < count; i++) {
        const css = colors[i % colors.length];
        const paint = paints.get(css) ?? color(css);
        paints.set(css, paint);
        const angle = Math.random() * Math.PI * 2;
        const out = speed * (0.4 + Math.random());
        const left = 0.5 + Math.random() * 0.4;
        bits.push({ x, y, z, vx: Math.cos(angle) * out, vy: 2 + Math.random() * 2.5, vz: Math.sin(angle) * out, left, paint });
      }
      bits = bits.slice(-MOST);
    },
    animate(seconds) {
      if (!bits.length && !mesh.count) return;
      bits = bits.filter((b) => (b.left -= seconds) > 0);
      bits.forEach((b, i) => {
        b.vy -= FALL * seconds;
        b.x += b.vx * seconds;
        b.y += b.vy * seconds;
        b.z += b.vz * seconds;
        mesh.setMatrixAt(i, place.setPosition(b.x, b.y, b.z));
        mesh.setColorAt(i, b.paint);
      });
      mesh.count = bits.length;
      mesh.instanceMatrix.needsUpdate = true;
      mesh.instanceColor!.needsUpdate = true;
    },
  };
}
