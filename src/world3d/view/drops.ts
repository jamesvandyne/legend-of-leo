// Gems and hearts on the ground: they bounce when they fall, turn, and
// blink before they go.

import { ExtrudeGeometry, Group, Mesh, OctahedronGeometry, Shape } from "three";
import { DROP_SECONDS, type Drop, type DropKind } from "../rules/drops";
import { keeper } from "./keep";
import { color, material, shadowed } from "./make";
import type { Layer } from "./types";

const GEM = new OctahedronGeometry(0.16);

function heartShape(): ExtrudeGeometry {
  const s = new Shape();
  s.moveTo(0, -0.5);
  s.bezierCurveTo(-0.6, -0.05, -0.55, 0.45, -0.25, 0.45);
  s.bezierCurveTo(-0.08, 0.45, 0, 0.3, 0, 0.22);
  s.bezierCurveTo(0, 0.3, 0.08, 0.45, 0.25, 0.45);
  s.bezierCurveTo(0.55, 0.45, 0.6, -0.05, 0, -0.5);
  const heart = new ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 2, curveSegments: 8 });
  heart.center();
  heart.scale(0.45, 0.45, 0.45);
  return heart;
}

export function drawDrops(): Layer {
  const group = new Group();
  const looks = {
    heart: { shape: heartShape(), skin: material("#e8392f", { emissive: color("#5a0a06"), roughness: 0.3 }) },
    green: { shape: GEM, skin: material("#2bd46a", { emissive: color("#0d6b2c"), metalness: 0.3, roughness: 0.15 }) },
    blue: { shape: GEM, skin: material("#3f84ff", { emissive: color("#0b2f8a"), metalness: 0.3, roughness: 0.15 }) },
  };
  const keep = keeper(
    group,
    (drop: Drop) => drop.kind,
    (kind: DropKind) => ({ group: shadowed(new Mesh(looks[kind].shape, looks[kind].skin)) }),
  );
  return {
    group,
    draw({ state, height, time, calm }) {
      keep(state.here.drops, ({ group: mesh }, { id, x, z, age }) => {
        const bounce = age < 0.6 ? Math.abs(Math.sin(age * 10)) * 0.4 * (1 - age / 0.6) : calm ? 0 : Math.sin(time * 4 + id) * 0.05 + 0.05;
        mesh.position.set(x, height(x, z) + 0.3 + bounce, z);
        mesh.rotation.y = calm ? 0 : age * 2.5;
        mesh.visible = calm || age < DROP_SECONDS - 3 || Math.floor(age * 10) % 2 === 0;
      });
    },
  };
}
