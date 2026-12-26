// A place's bushes, until Leo cuts them.

import { IcosahedronGeometry, type InstancedMesh, Matrix4 } from "three";
import { pick } from "../../rng";
import type { Place, WorldMap } from "../rules";
import { seededRng } from "../rules/noise";
import type { Height } from "./land";
import { color, many, material, roughen, shadowed, type Placed } from "./make";
import { spotsOf } from "./nature";
import type { Frame } from "./types";

const GONE = new Matrix4().makeScale(0, 0, 0);

/** `map` is as it was before any were cut. */
export function drawBushes({ map }: Place, height: Height): { mesh: InstancedMesh; animate(frame: Frame): void } {
  const rng = seededRng(5);
  const greens = ["#2d6a2b", "#3b7d33", "#346f2c"].map(color);
  const spots = spotsOf(map, "bush");
  const placed = spots.map(({ x, z }): Placed => ({
    x,
    y: height(x, z) + 0.2,
    z,
    size: [1, 0.75, 1],
    turn: rng() * 6,
    color: pick(rng, greens),
  }));
  const mesh = shadowed(many(roughen(new IcosahedronGeometry(0.45, 1), 0.4, "soft"), material("#ffffff", { roughness: 0.85 }), placed));
  let shown: WorldMap = map;
  return {
    mesh,
    animate({ state }) {
      const now = state.place.map;
      if (now === shown) return;
      shown = now;
      spots.forEach(({ square }, i) => {
        if (now.things[square] !== "bush") mesh.setMatrixAt(i, GONE);
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
