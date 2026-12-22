// Small helpers for making three.js things.

import {
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  InstancedMesh,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  type Material,
  type MeshStandardMaterialParameters,
} from "three";

/** A colour as written in CSS, for three.js to light. */
export const color = (css: string): Color => new Color(css).convertSRGBToLinear();

export const material = (css: string, more: MeshStandardMaterialParameters = {}): MeshStandardMaterial =>
  new MeshStandardMaterial({ color: color(css), roughness: 0.75, ...more });

/** Make a mesh cast shadows and show those of others. */
export function shadowed<M extends Mesh>(mesh: M): M {
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/** Add a mesh to a parent at a spot. */
export function part(parent: Object3D, geometry: BufferGeometry, mat: Material, x: number, y: number, z: number): Mesh {
  const mesh = shadowed(new Mesh(geometry, mat));
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

export interface Placed {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  /** Width, height and depth, where 1 is as modelled. */
  readonly size: readonly [number, number, number];
  readonly turn?: number;
  readonly color: Color;
}

/** Many copies of one shape, drawn at once. */
export function many(geometry: BufferGeometry, mat: Material, placed: readonly Placed[]): InstancedMesh {
  const mesh = new InstancedMesh(geometry, mat, placed.length);
  const at = new Object3D();
  placed.forEach((p, i) => {
    at.position.set(p.x, p.y, p.z);
    at.rotation.set(0, p.turn ?? 0, 0);
    at.scale.set(...p.size);
    at.updateMatrix();
    mesh.setMatrixAt(i, at.matrix);
    mesh.setColorAt(i, p.color);
  });
  // Copies are spread over the whole map, so there is no telling from the
  // shape alone whether any is on screen.
  mesh.frustumCulled = false;
  return mesh;
}

/** The same number in [0, 1) for the same corner, so shared corners of a
 *  shape stay together when it is roughened. */
function cornerNoise(x: number, y: number, z: number): number {
  const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453;
  return s - Math.floor(s);
}

/** Push a round shape's corners in and out. "soft" shades it as if it were
 *  still round, like leaves; "hard" shows its faces, like a rock. */
export function roughen<G extends BufferGeometry>(geometry: G, amount: number, shading: "soft" | "hard"): G {
  const p = geometry.attributes.position;
  const normals: number[] = [];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const length = Math.hypot(x, y, z) || 1;
    const k = 1 + (cornerNoise(+x.toFixed(3), +y.toFixed(3), +z.toFixed(3)) - 0.5) * amount;
    normals.push(x / length, y / length, z / length);
    p.setXYZ(i, x * k, y * k, z * k);
  }
  if (shading === "soft") geometry.setAttribute("normal", new Float32BufferAttribute(normals, 3));
  else geometry.computeVertexNormals();
  return geometry;
}
