// The forest's look.

import { Group } from "three";
import type { Place } from "../../rules";
import { seededRng } from "../../rules/noise";
import { woodlandHeight } from "../land";
import { drawFireflies, drawGrass, drawGround, drawSmallThings, drawTrees, drawWater, paintWoodland } from "../nature";
import type { PlaceView } from "../types";

export function drawForest({ map }: Place): PlaceView {
  const rng = seededRng(11);
  const group = new Group();
  const height = woodlandHeight(map);
  const wind = { value: 0 };
  const water = drawWater(map);
  const fireflies = drawFireflies(map, rng);
  group.add(
    drawGround(map, height, paintWoodland(map)),
    drawGrass(map, height, rng, wind, 9),
    ...drawTrees(map, height, rng, { outside: 0.6, pine: 0.3 }),
    ...drawSmallThings(map, height, rng),
    water.mesh,
    fireflies.points,
  );
  return {
    group,
    height,
    haze: "#a8c9a0",
    animate({ time, calm }) {
      if (calm) return;
      wind.value = time;
      water.animate(time);
      fireflies.animate(time);
    },
  };
}
