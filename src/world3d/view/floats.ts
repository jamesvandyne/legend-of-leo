// Small pictures that float up and fade: a z now and then while Leo sleeps,
// and a heart when he gets one back.

import { Group, Sprite, SpriteMaterial, type Texture } from "three";
import { painted } from "./make";
import type { Layer } from "./types";

const LIFE = 2.2;
const Z_EVERY = 0.9;
/** As many as can be in the air at once. */
const POOL = 8;

export function drawFloats(): Layer {
  const group = new Group();
  const pictures = { z: letterZ(), heart: heart() };
  const floats = Array.from({ length: POOL }, () => {
    const sprite = new Sprite(new SpriteMaterial({ transparent: true, depthWrite: false }));
    sprite.visible = false;
    group.add(sprite);
    return { sprite, age: LIFE, x: 0, y: 0 };
  });
  let next = 0;
  let toZ = 0;
  const float = (picture: Texture, x: number, y: number, z: number) => {
    const f = floats[next];
    next = (next + 1) % POOL;
    const mat = f.sprite.material as SpriteMaterial;
    if (!mat.map !== !picture) mat.needsUpdate = true;
    mat.map = picture;
    f.sprite.position.set(x, y, z);
    Object.assign(f, { age: 0, x, y });
  };
  return {
    group,
    draw({ state: { leo, sleep }, events, seconds, calm, height }) {
      if (events.some((e) => e.type === "arrived")) for (const f of floats) f.age = LIFE;
      toZ -= seconds;
      if (sleep && toZ <= 0) {
        toZ = Z_EVERY;
        // Over his pillow.
        float(pictures.z, leo.x + 0.1, height(leo.x, leo.z) + 1.05, leo.z - 1.15);
      }
      if (events.some((e) => e.type === "healed"))
        float(pictures.heart, leo.x, height(leo.x, leo.z) + (sleep ? 1.1 : 1.5), leo.z - (sleep ? 0.45 : 0));
      for (const f of floats) {
        f.age += seconds;
        f.sprite.visible = f.age < LIFE;
        if (!f.sprite.visible) continue;
        // With less motion they stay where they are, and only fade.
        const up = calm ? 0 : f.age;
        f.sprite.position.y = f.y + up * 0.45;
        f.sprite.position.x = f.x + (1 - Math.cos(up * 3)) * 0.1;
        f.sprite.scale.setScalar(0.3 + up * 0.18);
        f.sprite.material.opacity = 1 - f.age / LIFE;
      }
    },
  };
}

const letterZ = () =>
  painted(64, 64, (g) => {
    g.font = "bold 52px system-ui,sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.lineWidth = 6;
    g.strokeStyle = "#1d2b4a";
    g.strokeText("z", 32, 34);
    g.fillStyle = "#dfe9ff";
    g.fillText("z", 32, 34);
  });

const heart = () =>
  painted(64, 64, (g) => {
    g.scale(4, 4);
    g.translate(1, 1);
    const shape = new Path2D("M7 12.5 1.2 6.6A3.3 3.3 0 0 1 7 3a3.3 3.3 0 0 1 5.8 3.6z");
    g.lineWidth = 1.5;
    g.strokeStyle = "#ffffff";
    g.stroke(shape);
    g.fillStyle = "#e8392f";
    g.fill(shape);
  });
