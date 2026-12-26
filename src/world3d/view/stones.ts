// The glowing stones Leo travels by, each with a sign saying where to.

import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CircleGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Points,
  PointsMaterial,
  TorusGeometry,
} from "three";
import { toPlain } from "../../text";
import type { Place } from "../rules";
import { getPlace } from "../rules/places";
import type { Height } from "./land";
import { box, color, material, part, signTexture } from "./make";
import type { Frame } from "./types";

const SPARKS = 24;

export function drawStones(place: Place, height: Height): { group: Group; animate(frame: Frame): void } {
  const group = new Group();
  const moving = place.exits.filter((e) => e.kind === "stone").map(({ x, z, to }) => {
    const stone = new Group();
    stone.position.set(x, height(x, z) + 0.02, z);
    group.add(stone);
    part(stone, new CylinderGeometry(0.62, 0.7, 0.08, 32), material("#8fa0b8", { roughness: 0.6 }), 0, 0, 0).castShadow = false;
    const ring = new Mesh(
      new TorusGeometry(0.5, 0.05, 8, 40),
      new MeshStandardMaterial({ color: color("#7fd8ff"), emissive: color("#38b6ff"), emissiveIntensity: 1.4, transparent: true, opacity: 0.85 }),
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.06;
    const glow = new MeshBasicMaterial({ color: "#bff0ff", transparent: true, opacity: 0.35, blending: AdditiveBlending, depthWrite: false });
    const inner = new Mesh(new CircleGeometry(0.42, 32), glow);
    inner.rotation.x = -Math.PI / 2;
    inner.position.y = 0.07;
    const sparks = new BufferAttribute(new Float32Array(SPARKS * 3), 3);
    const cloud = new BufferGeometry();
    cloud.setAttribute("position", sparks);
    const points = new Points(cloud, new PointsMaterial({ color: color("#bff0ff"), size: 0.09, transparent: true, blending: AdditiveBlending, depthWrite: false }));
    points.frustumCulled = false;
    stone.add(ring, inner, points);

    const wood = material("#7a5532");
    part(stone, new CylinderGeometry(0.05, 0.06, 1.3, 8), material("#6b4a2e"), 0.95, 0.65, 0);
    const { name } = getPlace(to);
    const words = signTexture([`→ ${toPlain(name.en)}`, toPlain(name.ja)], "#f1e3c2", "#4a2e14");
    const board = box(stone, [1.3, 0.42, 0.06], wood, 0.95, 1.18, 0);
    board.material = [wood, wood, wood, wood, new MeshStandardMaterial({ map: words, roughness: 0.8 }), wood];
    return { ring, glow, sparks };
  });
  return {
    group,
    animate({ time, calm }) {
      const now = calm ? 0 : time;
      for (const { ring, glow, sparks } of moving) {
        ring.rotation.z = now;
        glow.opacity = 0.25 + Math.sin(now * 3) * 0.12;
        for (let i = 0; i < SPARKS; i++) {
          const up = (now * 0.5 + i / SPARKS) % 1;
          const turn = i * 2.4 + now;
          sparks.setXYZ(i, Math.cos(turn) * 0.4 * (1 - up * 0.5), 0.1 + up * 1.6, Math.sin(turn) * 0.4 * (1 - up * 0.5));
        }
        sparks.needsUpdate = true;
      }
    },
  };
}
