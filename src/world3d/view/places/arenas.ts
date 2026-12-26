// The look of the stages battles are seen on: a clearing in the forest and a
// hollow in the dunes.

import { Group } from "three";
import type { Place } from "../../rules";
import { hash, seededRng } from "../../rules/noise";
import { drawCacti } from "../cacti";
import { woodlandHeight } from "../land";
import { drawGrass, drawGround, drawSmallThings, drawTrees, paintWoodland, spotsOf } from "../nature";
import type { PlaceView } from "../types";
import { duneHeight, paintSand } from "./desert";

export function drawGlade({ map }: Place): PlaceView {
  const rng = seededRng(3);
  const group = new Group();
  const height = woodlandHeight(map);
  const wind = { value: 0 };
  // More trees than in the forest itself, so it feels closed in.
  group.add(
    drawGround(map, height, paintWoodland(map)),
    drawGrass(map, height, rng, wind, 9),
    ...drawTrees(map, height, rng, { outside: 0.5, pine: 0.4 }),
    ...drawSmallThings(map, height, rng),
  );
  return {
    group,
    height,
    haze: "#a8c9a0",
    animate({ time, calm }) {
      if (!calm) wind.value = time;
    },
  };
}

export function drawDunes({ map }: Place): PlaceView {
  const group = new Group();
  const height = duneHeight(map);
  const kinds = ["saguaro", "barrel", "pear"] as const;
  const cacti = spotsOf(map, "cactus").map(({ x, z }) => ({
    x,
    z,
    kind: kinds[Math.floor(hash(x * 2, z * 2) * kinds.length)],
    size: 0.9 + hash(z * 2, x * 2) * 0.4,
    turn: hash(x * 2, z * 4) * 6,
  }));
  group.add(drawGround(map, height, paintSand(map)), ...drawSmallThings(map, height, seededRng(4)), ...drawCacti(cacti, height));
  return { group, height, haze: "#e3bf86" };
}
