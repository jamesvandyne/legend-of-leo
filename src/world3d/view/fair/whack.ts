// Whack-a-Slime's mat, its nine holes, and the slimes that come out of them.

import { CircleGeometry, Group, PlaneGeometry, RingGeometry, TorusGeometry } from "three";
import { HOLES, MAT, type Whack } from "../../rules/whack";
import { jelly, SLIME_COLORS, slimeShape } from "../foes/slime";
import { material } from "../make";
import type { Pile } from "../pile";
import type { Frame } from "../types";

const FLAT = [-Math.PI / 2, 0, 0] as const;
/** How far down a slime goes: out of sight under the floor. */
const DEEP = 0.8;
/** How flat a bonked one is, and how wide. */
const BONKED = [1.4, 0.45, 1.4] as const;

export function drawMat(pile: Pile): void {
  pile.add(new PlaneGeometry(4.6, 4.6), "#f4c542", MAT.x, 0.004, MAT.z, { turn: FLAT });
  pile.add(new RingGeometry(3, 3.25, 4, 1), "#e67e22", MAT.x, 0.006, MAT.z, { turn: [-Math.PI / 2, 0, Math.PI / 4] });
  for (const { x, z } of HOLES) {
    pile.add(new CircleGeometry(0.4, 24), "#1b1410", x, 0.01, z, { turn: FLAT });
    pile.add(new TorusGeometry(0.42, 0.05, 6, 24), "#8a5a34", x, 0.02, z, { turn: FLAT });
  }
}

export function drawPopUps(group: Group): (whack: Whack | null, frame: Frame) => void {
  const green = jelly(SLIME_COLORS.skin, SLIME_COLORS.glow);
  const gold = jelly("#f2c63a", SLIME_COLORS.glow);
  const inside = material(SLIME_COLORS.inside);
  const shapes = HOLES.map(({ x, z }) => {
    const shape = slimeShape(green, inside);
    shape.group.position.set(x, -DEEP, z);
    shape.group.visible = false;
    group.add(shape.group);
    return shape;
  });
  return (whack, { time, calm }) =>
    shapes.forEach(({ group: slime, body }, i) => {
      const now = whack?.slimes[i];
      slime.visible = now !== undefined && now.mood !== "down";
      if (!now || !slime.visible) return;
      body.material = now.gold ? gold : green;
      slime.rotation.y = now.face;
      slime.position.y = (now.out - 1) * DEEP + (now.mood === "up" && !calm ? Math.sin(time * 12) * 0.03 : 0);
      if (now.mood === "bonked") slime.scale.set(...BONKED);
      else slime.scale.setScalar(1);
    });
}
