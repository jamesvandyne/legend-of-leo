import type { CanvasTexture } from "three";
import { painted } from "../make";

/** Upright stripes of two colours, `count` in all. */
export const stripes = (one: string, other: string, count: number): CanvasTexture =>
  painted(128, 16, (g) => {
    for (let i = 0; i < count; i++) {
      g.fillStyle = i % 2 ? other : one;
      g.fillRect((i * 128) / count, 0, 128 / count, 16);
    }
  });
