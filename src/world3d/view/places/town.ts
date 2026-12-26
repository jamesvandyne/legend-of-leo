// Maple Town's look.

import { ConeGeometry, CylinderGeometry, DoubleSide, Group, Mesh } from "three";
import { strings3d } from "../../../text/world3d";
import type { Place } from "../../rules";
import { hash, seededRng } from "../../rules/noise";
import { FOUNTAIN, townPlan, type Shop, type Town } from "../../rules/places/town";
import { drawHouses, type HouseLook } from "../buildings";
import type { Height } from "../land";
import { material, part } from "../make";
import { drawPlayground } from "../playground";
import { drawGrass, drawGround, drawSmallThings, drawTrees } from "../nature";
import { createPile } from "../pile";
import { CLOTH, drawBench, drawCafeTable, drawCup, drawLamps, drawRoadLine, drawUmbrella, paintStreets, streetHeight } from "../streets";
import type { PlaceView } from "../types";

const WALLS = ["#f3e6cf", "#cfe2ef", "#f6d3c0", "#f7f2e8", "#e2edd2", "#f4e3a6"];
const ROOFS = ["#b5482f", "#7a4a2e", "#4f6b8a", "#3f6b4a", "#8a3f3f"];

const SHOP_LOOKS: Record<Shop, HouseLook> = {
  home: {
    wall: "#ffe08a",
    roof: "#3f6fb5",
    chimney: true,
    doormat: "#a0522d",
    sign: { label: strings3d.leosHouse, background: "#2f6fd0", ink: "#ffffff" },
  },
  workshop: {
    wall: "#f5f1e6",
    roof: "#2e2f36",
    roofHeight: 0.75,
    awning: "#2e2f36",
    sign: { label: strings3d.workshop, background: "#2e2f36", ink: "#ffffff" },
  },
  cafe: {
    wall: "#ead7bd",
    roof: "#5a3a28",
    awning: "#6f4e37",
    sign: { label: strings3d.cafe, background: "#3b2a20", ink: "#f5e6c8" },
  },
  bakery: {
    wall: "#fbe9d2",
    roof: "#b5482f",
    awning: "#d9534f",
    sign: { label: strings3d.bakery, background: "#fff7e6", ink: "#7a3b1c" },
  },
  toys: {
    wall: "#fbe9d2",
    roof: "#4f6b8a",
    awning: "#3f8fd6",
    sign: { label: strings3d.toys, background: "#fff7e6", ink: "#7a3b1c" },
  },
  school: {
    wall: "#f4efe2",
    roof: "#b23a3a",
    awning: "#2f6b3f",
    sign: { label: strings3d.school, background: "#2f6b3f", ink: "#ffffff" },
  },
};

const plainLook = (x: number, z: number): HouseLook => ({
  wall: WALLS[Math.floor(hash(x, z) * WALLS.length)],
  roof: ROOFS[Math.floor(hash(z, x) * ROOFS.length)],
  chimney: hash(x + 3, z) < 0.6,
});

export function drawTown(place: Place): PlaceView {
  const { map } = place;
  const plan = townPlan();
  const rng = seededRng(13);
  const group = new Group();
  const height = streetHeight(map);
  const wind = { value: 0 };
  const fountain = drawFountain(height);
  const playground = drawPlayground(height);
  const isOpen = (shop: Shop) => place.exits.some((e) => e.to === shop);
  const houses = plan.houses.map((h) => ({
    ...h,
    look: h.shop ? { ...SHOP_LOOKS[h.shop], closed: !isOpen(h.shop) } : plainLook(h.x, h.z),
  }));
  group.add(
    drawGround(map, height, paintStreets(map, ["#2f5326", "#6aa443"])),
    drawGrass(map, height, rng, wind, 6),
    ...drawTrees(map, height, rng, { outside: 0.4, pine: 0.15 }),
    ...drawSmallThings(map, height, rng),
    drawHouses(houses, height),
    drawLamps(plan.lamps, height),
    drawFurniture(plan, height),
    fountain.group,
    playground.group,
  );
  return {
    group,
    height,
    haze: "#b9d3e3",
    animate(frame) {
      playground.animate(frame);
      const { time, calm } = frame;
      if (calm) return;
      wind.value = time;
      fountain.animate(time);
    },
  };
}

/** The lines on the main streets, the park's benches and the coffee shop's tables. */
function drawFurniture({ map, benches, tables }: Town, height: Height): Group {
  const group = new Group();
  const pile = createPile();
  const cloth = createPile();
  drawRoadLine(pile, map, height, "x", 23.5);
  drawRoadLine(pile, map, height, "z", 31.5);
  // They look over the park.
  for (const { x, z } of benches) drawBench(pile.at(x, height(x, z), z, Math.PI));
  tables.forEach(({ x, z }, i) => {
    const here = pile.at(x, height(x, z), z);
    drawCafeTable(here);
    // The first is Mum and Dad's: nothing hides them.
    if (i === 0) return;
    drawUmbrella(here, cloth.at(x, height(x, z), z));
    drawCup(here, 0.13, 0.745, 0.05);
    drawCup(here, -0.12, 0.745, -0.08);
  });
  group.add(pile.mesh(), cloth.mesh(CLOTH));
  return group;
}

function drawFountain(height: Height): { group: Group; animate(time: number): void } {
  const { x, z } = FOUNTAIN;
  const group = new Group();
  group.position.set(x, height(x, z), z);
  const stone = material("#c9c2b4", { roughness: 0.8 });
  part(group, new CylinderGeometry(1.45, 1.55, 0.45, 32), stone, 0, 0.22, 0);
  const water = material("#4aa3d4", { roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.85 });
  const pool = new Mesh(new CylinderGeometry(1.28, 1.28, 0.06, 32), water);
  // Just over the rim, so the stone doesn't cover it.
  pool.position.y = 0.43;
  part(group, new CylinderGeometry(0.16, 0.22, 1, 12), stone, 0, 0.8, 0);
  part(group, new CylinderGeometry(0.6, 0.3, 0.16, 24), stone, 0, 1.3, 0);
  const mist = material("#d8f1ff", { transparent: true, opacity: 0.55, roughness: 0.1, side: DoubleSide });
  const spray = new Mesh(new ConeGeometry(0.28, 0.7, 16, 1, true), mist);
  spray.position.y = 1.72;
  group.add(pool, spray);
  return {
    group,
    animate(time) {
      const wide = 1 + Math.sin(time * 5) * 0.06;
      spray.scale.set(wide, 1 + Math.sin(time * 7) * 0.15, wide);
      spray.rotation.y = time;
    },
  };
}
