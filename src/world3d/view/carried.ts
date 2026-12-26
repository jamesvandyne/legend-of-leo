// What Leo can pick up: on the ground, over his head and in the air. A gold
// ring shows who a throw would go for.

import { type BufferGeometry, type Color, DodecahedronGeometry, Group, InstancedMesh, Mesh, MeshBasicMaterial, Object3D, RingGeometry } from "three";
import { aimTarget, type Carry } from "../rules";
import { hash } from "../rules/noise";
import { color, material, roughen, shadowed } from "./make";
import type { Layer } from "./types";

/** The most of one kind in a place. */
const MOST = 80;
/** How high over Leo's feet he holds something. */
const HELD = 1.36;

const LOOKS: Readonly<Record<Carry, () => { shape: BufferGeometry; colors: readonly Color[] }>> = {
  rock: () => ({
    shape: roughen(new DodecahedronGeometry(0.14, 0), 0.45, "hard"),
    colors: ["#8d9296", "#a7a59c", "#767c82"].map(color),
  }),
};

export function drawCarried(): Layer {
  const group = new Group();
  const kinds = (Object.keys(LOOKS) as Carry[]).map((what) => {
    const { shape, colors } = LOOKS[what]();
    const mesh = shadowed(new InstancedMesh(shape, material("#ffffff", { roughness: 0.85 }), MOST));
    mesh.frustumCulled = false;
    mesh.setColorAt(0, colors[0]);
    group.add(mesh);
    return { what, mesh, colors };
  });
  const ring = new Mesh(
    new RingGeometry(0.38, 0.5, 28).rotateX(-Math.PI / 2) as RingGeometry,
    new MeshBasicMaterial({ color: "#ffd34d", transparent: true, opacity: 0.85, depthWrite: false, fog: false }),
  );
  ring.renderOrder = 6;
  group.add(ring);

  const one = new Object3D();
  let drawn: unknown;
  let moving = false;
  return {
    group,
    draw({ state, height, time, calm }) {
      const { leo, here, lost } = state;
      const target = leo.carry && !lost ? aimTarget(state) : null;
      ring.visible = target !== null;
      if (target) {
        ring.position.set(target.x, height(target.x, target.z) + 0.05, target.z);
        const size = calm ? 1 : 1 + Math.sin(time * 8) * 0.08;
        ring.scale.set(size, 1, size);
      }

      // Most of the time they all lie still.
      const moves = leo.carry !== null || here.thrown.length > 0;
      if (drawn === here.loose && !moves && !moving) return;
      drawn = here.loose;
      moving = moves;
      for (const { what, mesh, colors } of kinds) {
        let count = 0;
        const put = (id: number, x: number, y: number, z: number, spin: number) => {
          if (count === MOST) return;
          one.position.set(x, y, z);
          one.rotation.set(hash(id, 1) * 3 + spin, hash(id, 2) * 3, spin * 0.6);
          one.updateMatrix();
          mesh.setMatrixAt(count, one.matrix);
          mesh.setColorAt(count++, colors[id % colors.length]);
        };
        if (leo.carry === what) put(0, leo.x, height(leo.x, leo.z) + leo.height + HELD, leo.z, 0);
        for (const t of here.thrown) if (t.what === what) put(t.id, t.x, height(t.x, t.z) + t.height, t.z, time * 14);
        for (const l of here.loose) if (l.what === what) put(l.id, l.x, height(l.x, l.z) + 0.08, l.z, 0);
        mesh.count = count;
        mesh.instanceMatrix.needsUpdate = true;
        mesh.instanceColor!.needsUpdate = true;
      }
    },
  };
}
