// Small helpers for making three.js things.

import {
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  Color,
  Float32BufferAttribute,
  InstancedMesh,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  sRGBEncoding,
  type Material,
  type MeshStandardMaterialParameters,
} from "three";
import { pieces, type Bilingual, type Text } from "../../text";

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
  /** Tipped over to the south, and to the west. */
  readonly tip?: readonly [number, number];
  readonly color: Color;
}

/** Many copies of one shape, drawn at once. */
export function many(geometry: BufferGeometry, mat: Material, placed: readonly Placed[]): InstancedMesh {
  const mesh = new InstancedMesh(geometry, mat, placed.length);
  const at = new Object3D();
  placed.forEach((p, i) => {
    at.position.set(p.x, p.y, p.z);
    at.rotation.set(p.tip?.[0] ?? 0, p.turn ?? 0, p.tip?.[1] ?? 0);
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

/** Add a box to a parent, by its size and its middle. */
export const box = (parent: Object3D, size: readonly [number, number, number], mat: Material, x: number, y: number, z: number): Mesh =>
  part(parent, new BoxGeometry(...size), mat, x, y, z);

/** A picture painted on a canvas, for a sign, a floor or a poster. */
export function painted(width: number, height: number, paint: (g: CanvasRenderingContext2D) => void): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  paint(canvas.getContext("2d")!);
  const texture = new CanvasTexture(canvas);
  texture.encoding = sRGBEncoding;
  texture.anisotropy = 4;
  return texture;
}

const SIGN_FONT = 'system-ui,"Hiragino Maru Gothic ProN",sans-serif';

/** A sign's board: lines of text in a frame, each as big as fits, with
 *  furigana. */
export function signTexture(lines: readonly (string | Text)[], background: string, ink: string, width = 512, height = 160): CanvasTexture {
  return painted(width, height, (g) => {
    g.fillStyle = background;
    g.fillRect(0, 0, width, height);
    g.strokeStyle = "rgba(0,0,0,.35)";
    g.lineWidth = 10;
    g.strokeRect(5, 5, width - 10, height - 10);
    g.fillStyle = ink;
    g.textBaseline = "middle";
    const row = (height * 0.8) / lines.length;
    lines.forEach((line, i) => {
      const parts = typeof line === "string" ? [{ words: line }] : pieces(line);
      const read = parts.some((p) => "reading" in p);
      // Kanji are a little smaller, with room for their readings above.
      let size = Math.round(row * (read ? 0.66 : 0.8));
      const across = () => parts.reduce((sum, p) => sum + g.measureText(p.words).width, 0);
      do g.font = `bold ${size}px ${SIGN_FONT}`;
      while (across() > width * 0.88 && --size > 12);
      let x = (width - across()) / 2;
      const y = height * 0.1 + row * (i + 0.5) + 3 + (read ? size * 0.2 : 0);
      for (const { words, reading } of parts as { words: string; reading?: string }[]) {
        g.textAlign = "left";
        g.font = `bold ${size}px ${SIGN_FONT}`;
        const wide = g.measureText(words).width;
        g.fillText(words, x, y);
        if (reading) {
          g.textAlign = "center";
          g.font = `bold ${Math.round(size * 0.42)}px ${SIGN_FONT}`;
          g.fillText(reading, x + wide / 2, y - size * 0.7);
        }
        x += wide;
      }
    });
  });
}

/** Both languages of a sign. */
export const signLines = (label: Bilingual): Text[] => [label.en, label.ja];
