// Joining small shapes into one, so that something made of many parts is
// drawn in few goes.

import { BufferGeometry, Float32BufferAttribute, Mesh, type Group, type MeshStandardMaterial } from "three";
import { material, shadowed } from "./make";

/** Turn the shapes directly in a group into one, keeping their colours. The
 *  groups inside it stay as they are, so they can still turn. Everything is
 *  as rough as `roughness` says. */
export function mergeShapes(group: Group, roughness: number): Mesh {
  const shapes = group.children.filter((c): c is Mesh<BufferGeometry, MeshStandardMaterial> => c instanceof Mesh);
  const positions: number[] = [];
  const normals: number[] = [];
  const colors: number[] = [];
  for (const shape of shapes) {
    shape.updateMatrix();
    const flat = shape.geometry.index ? shape.geometry.toNonIndexed() : shape.geometry.clone();
    flat.applyMatrix4(shape.matrix);
    const { position, normal } = flat.attributes;
    const { r, g, b } = shape.material.color;
    for (let i = 0; i < position.count; i++) {
      positions.push(position.getX(i), position.getY(i), position.getZ(i));
      normals.push(normal.getX(i), normal.getY(i), normal.getZ(i));
      colors.push(r, g, b);
    }
    group.remove(shape);
    shape.geometry.dispose();
    flat.dispose();
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new Float32BufferAttribute(normals, 3));
  geometry.setAttribute("color", new Float32BufferAttribute(colors, 3));
  const mesh = shadowed(new Mesh(geometry, material("#ffffff", { roughness, vertexColors: true })));
  group.add(mesh);
  return mesh;
}
