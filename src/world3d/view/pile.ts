// Many small shapes made into one mesh, each keeping its own colour, so a
// whole street or a room full of furniture is drawn in one go.

import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Euler,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  Quaternion,
  Vector3,
  type MeshStandardMaterialParameters,
} from "three";
import { color, shadowed } from "./make";

export interface Turned {
  /** Around x, y and z, in radians. */
  readonly turn?: readonly [number, number, number];
  readonly size?: readonly [number, number, number];
}

export interface Pile {
  /** Add a shape by its middle. The shape is used up. */
  add(geometry: BufferGeometry, css: string, x: number, y: number, z: number, how?: Turned): void;
  box(size: readonly [number, number, number], css: string, x: number, y: number, z: number, how?: Turned): void;
  /** The same pile, but adding around a spot, turned to face `face`. */
  at(x: number, y: number, z: number, face?: number): Pile;
  /** Everything added so far. */
  mesh(more?: MeshStandardMaterialParameters): Mesh;
}

interface Piece {
  readonly geometry: BufferGeometry;
  readonly css: string;
}

const matrix = (x: number, y: number, z: number, { turn = [0, 0, 0], size = [1, 1, 1] }: Turned = {}) =>
  new Matrix4().compose(new Vector3(x, y, z), new Quaternion().setFromEuler(new Euler(...turn)), new Vector3(...size));

export const createPile = (): Pile => pileAt([], new Matrix4());

function pileAt(pieces: Piece[], from: Matrix4): Pile {
  const add: Pile["add"] = (geometry, css, x, y, z, how) => {
    const flat = geometry.index ? geometry.toNonIndexed() : geometry;
    flat.applyMatrix4(from.clone().multiply(matrix(x, y, z, how)));
    pieces.push({ geometry: flat, css });
  };
  return {
    add,
    box: (size, css, x, y, z, how) => add(new BoxGeometry(...size), css, x, y, z, how),
    at: (x, y, z, face = 0) => pileAt(pieces, from.clone().multiply(matrix(x, y, z, { turn: [0, face, 0] }))),
    mesh(more) {
      const count = pieces.reduce((sum, p) => sum + p.geometry.attributes.position.count, 0);
      const positions = new Float32Array(count * 3);
      const normals = new Float32Array(count * 3);
      const colors = new Float32Array(count * 3);
      let at = 0;
      for (const { geometry, css } of pieces) {
        const { position, normal } = geometry.attributes;
        positions.set(position.array, at);
        normals.set(normal.array, at);
        const c = color(css);
        for (let i = 0; i < position.array.length; i += 3) c.toArray(colors, at + i);
        at += position.array.length;
      }
      const all = new BufferGeometry();
      all.setAttribute("position", new BufferAttribute(positions, 3));
      all.setAttribute("normal", new BufferAttribute(normals, 3));
      all.setAttribute("color", new BufferAttribute(colors, 3));
      return shadowed(new Mesh(all, new MeshStandardMaterial({ roughness: 0.8, ...more, vertexColors: true })));
    },
  };
}
