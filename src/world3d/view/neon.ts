// Neon signs, for the arcade and the city.

import { Mesh, MeshBasicMaterial, PlaneGeometry, type CanvasTexture, type Object3D } from "three";
import { painted } from "./make";

const FONT = '"Press Start 2P",ui-monospace,Menlo,Consolas,monospace';

/** Glowing words on black, as big as fit. */
export function neonTexture(words: string, css: string, width = 512, height = 128): CanvasTexture {
  return painted(width, height, (g) => {
    g.fillStyle = "#0b0614";
    g.fillRect(0, 0, width, height);
    let size = Math.round(height * 0.62);
    do g.font = `bold ${size}px ${FONT}`;
    while (g.measureText(words).width > width * 0.88 && --size > 10);
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.shadowColor = g.fillStyle = css;
    g.shadowBlur = 18;
    for (let i = 0; i < 3; i++) g.fillText(words, width / 2, height / 2 + 4);
    g.shadowBlur = 0;
    g.globalAlpha = 0.6;
    g.fillStyle = "#fff";
    g.fillText(words, width / 2, height / 2 + 4);
  });
}

/** A sign that shines by itself, facing south. */
export function neonSign(parent: Object3D, words: string, css: string, width: number, height: number, x: number, y: number, z: number): Mesh {
  const across = 512;
  const sign = new Mesh(
    new PlaneGeometry(width, height),
    new MeshBasicMaterial({ map: neonTexture(words, css, across, Math.round((across * height) / width)) }),
  );
  sign.position.set(x, y, z);
  parent.add(sign);
  return sign;
}
