import { Group, Mesh, SphereGeometry, type Material } from "three";
import { HOP_SECONDS } from "../../rules/foes";
import { color, material, shadowed } from "../make";
import type { FoeLook } from "./types";

const BODY = new SphereGeometry(0.34, 24, 16);
const CORE = new SphereGeometry(0.14, 12, 10);
const EYE = new SphereGeometry(0.045, 8, 6);
const eyes = material("#141414", { roughness: 0.2 });
const HOP_HEIGHT = 0.6;
export const SLIME_COLORS = { skin: "#55c25a", glow: "#0d3a12", inside: "#2f8a3a" };

export const jelly = (skin: string, glow: string) => material(skin, { roughness: 0.15, transparent: true, opacity: 0.86, emissive: color(glow) });

/** A slime's shape, sitting on the ground. Its body squashes and stretches. */
export function slimeShape(skin: Material, inside: Material): { group: Group; body: Mesh } {
  const group = new Group();
  const body = shadowed(new Mesh(BODY, skin));
  body.position.y = 0.3;
  const core = new Mesh(CORE, inside);
  core.position.y = 0.24;
  group.add(body, core);
  for (const side of [-1, 1]) {
    const eye = new Mesh(EYE, eyes);
    eye.position.set(side * 0.1, 0.08, 0.3);
    body.add(eye);
  }
  return { group, body };
}

export function drawSlime(css = SLIME_COLORS.skin, glow = SLIME_COLORS.glow, inside = SLIME_COLORS.inside): FoeLook {
  const skin = jelly(css, glow);
  const { group, body } = slimeShape(skin, material(inside));
  return {
    group,
    skins: [skin],
    pose(foe, { time, calm }) {
      const hopping = foe.mood === "hop";
      const up = hopping ? Math.sin((1 - foe.left / HOP_SECONDS) * Math.PI) * HOP_HEIGHT : 0;
      // It squashes before a hop and stretches in it.
      const wide = hopping ? 0.85 : foe.left < 0.2 ? 1.25 : 1 + (calm ? 0 : Math.sin(time * 6 + foe.id) * 0.05);
      body.position.y = 0.3 / wide + up;
      body.scale.set(wide, 1 / wide, wide);
    },
  };
}
