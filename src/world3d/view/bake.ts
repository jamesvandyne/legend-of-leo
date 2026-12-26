// Joining many still shapes into a few, so they are quick to draw.

import { BufferAttribute, BufferGeometry, Color, Group, Light, Mesh, type Material, type MeshStandardMaterial } from "three";
import { shadowed } from "./make";

/** Several shapes as one. Those without colours are white. The shapes
 *  themselves are thrown away. */
export function joined(shapes: readonly BufferGeometry[]): BufferGeometry {
  const corners = shapes.reduce((n, g) => n + g.attributes.position.count, 0);
  const position = new Float32Array(corners * 3);
  const normal = new Float32Array(corners * 3);
  const colors = new Float32Array(corners * 3).fill(1);
  const uv = new Float32Array(corners * 2);
  const index: number[] = [];
  let at = 0;
  for (const g of shapes) {
    const { count } = g.attributes.position;
    position.set(g.attributes.position.array, at * 3);
    normal.set(g.attributes.normal.array, at * 3);
    if (g.attributes.color) colors.set(g.attributes.color.array, at * 3);
    if (g.attributes.uv) uv.set(g.attributes.uv.array, at * 2);
    if (g.index) for (let i = 0; i < g.index.count; i++) index.push(at + g.index.getX(i));
    else for (let i = 0; i < count; i++) index.push(at + i);
    at += count;
    g.dispose();
  }
  const all = new BufferGeometry();
  all.setAttribute("position", new BufferAttribute(position, 3));
  all.setAttribute("normal", new BufferAttribute(normal, 3));
  all.setAttribute("color", new BufferAttribute(colors, 3));
  all.setAttribute("uv", new BufferAttribute(uv, 2));
  all.setIndex(index);
  return all;
}

/** Give a whole shape one colour. Its material needs `vertexColors`. */
export function tinted(shape: BufferGeometry, tint: Color): BufferGeometry {
  const { count } = shape.attributes.position;
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) tint.toArray(colors, i * 3);
  return shape.setAttribute("color", new BufferAttribute(colors, 3));
}

/** Join everything in a group that shares a material into one mesh each, so
 *  share materials. Only for what never moves, with one material on each
 *  mesh: afterwards the group has only those and its lights. */
export function bake(group: Group): Group {
  group.updateMatrixWorld(true);
  const toGroup = group.matrixWorld.clone().invert();
  const sorted = new Map<Material, { shapes: BufferGeometry[]; casts: boolean }>();
  group.traverse((o) => {
    if (!(o instanceof Mesh)) return;
    const pile = sorted.get(o.material) ?? { shapes: [], casts: false };
    pile.shapes.push(o.geometry.applyMatrix4(o.matrixWorld.clone().premultiply(toGroup)));
    pile.casts = pile.casts || o.castShadow;
    sorted.set(o.material, pile);
  });
  const lights = group.children.filter((o) => o instanceof Light);
  group.clear();
  if (lights.length) group.add(...lights);
  for (const [material, { shapes, casts }] of sorted) {
    const mesh = shadowed(new Mesh(joined(shapes), material));
    mesh.castShadow = casts;
    group.add(mesh);
  }
  return group;
}

/** Join what hangs from each joint of a figure into one mesh, so the joints
 *  still move. Only its materials' colours are kept, on one shared finish. */
export function bakeJoints(root: Group, finish: MeshStandardMaterial): void {
  const joints: Group[] = [];
  root.traverse((o) => {
    if (o instanceof Group) joints.push(o);
  });
  for (const joint of joints) {
    const meshes = joint.children.filter((o): o is Mesh<BufferGeometry, MeshStandardMaterial> => o instanceof Mesh);
    if (!meshes.length) continue;
    const shapes = meshes.map((mesh) => {
      mesh.updateMatrix();
      return tinted(mesh.geometry.applyMatrix4(mesh.matrix), mesh.material.color);
    });
    const whole = shadowed(new Mesh(joined(shapes), finish));
    whole.receiveShadow = meshes[0].receiveShadow;
    joint.remove(...meshes);
    joint.add(whole);
  }
}
