// Tumbleweeds, rolling and hopping along: a ball of thin twigs round a core.

import { Group, IcosahedronGeometry, InstancedMesh, MeshStandardMaterial, Object3D, type Mesh } from "three";
import { joined } from "./bake";
import { color, material, shadowed } from "./make";
import type { Frame } from "./types";

const RADIUS = 0.38;

export function drawWeeds(count: number): { group: Group; animate(frame: Frame): void } {
  const inner = new IcosahedronGeometry(0.26, 1).rotateX(1).rotateY(2);
  const twigs = new MeshStandardMaterial({ color: color("#a07a46"), wireframe: true });
  const meshes = [
    new InstancedMesh(joined([new IcosahedronGeometry(RADIUS, 1), inner]), twigs, count),
    new InstancedMesh(new IcosahedronGeometry(0.12, 0), material("#8a6538", { roughness: 1 }), count),
  ];
  const group = new Group();
  for (const mesh of meshes) {
    mesh.frustumCulled = false;
    group.add(shadowed(mesh as Mesh));
  }
  const one = new Object3D();
  return {
    group,
    animate({ state: { here }, height }) {
      here.weeds.forEach(({ x, z, size, age, speed }, i) => {
        const hop = Math.abs(Math.sin(age * speed * 1.3)) * 0.45 * size;
        one.position.set(x, height(x, z) + 0.32 * size + hop, z);
        one.rotation.set(z * 2, 0, -x / (RADIUS * size));
        one.scale.setScalar(size);
        one.updateMatrix();
        for (const mesh of meshes) mesh.setMatrixAt(i, one.matrix);
      });
      for (const mesh of meshes) {
        mesh.count = here.weeds.length;
        mesh.instanceMatrix.needsUpdate = true;
      }
    },
  };
}
