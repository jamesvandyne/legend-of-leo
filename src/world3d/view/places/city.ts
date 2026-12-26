// Skyline City's look.

import { Group, Mesh, PlaneGeometry } from "three";
import type { Place } from "../../rules";
import { seededRng } from "../../rules/noise";
import { cityEdge, cityPlan } from "../../rules/places/city";
import { drawArcadeFront, drawArcadeSign, drawBenches, drawHotDogCart, drawHotel, drawStatue } from "../city/landmarks";
import { drawCars, drawPigeons } from "../city/moving";
import { drawLamps, drawRoadLines, drawTrafficLights, paintStreets, streetHeight } from "../city/streets";
import { material } from "../make";
import { drawGrass, drawGround, drawSmallThings, drawTrees } from "../nature";
import { drawTowers, fading } from "../skyline";
import type { PlaceView } from "../types";

export function drawCity({ map }: Place): PlaceView {
  const rng = seededRng(21);
  const plan = cityPlan();
  const edge = cityEdge();
  const height = streetHeight(map);
  const wind = { value: 0 };
  const pond = new Mesh(
    new PlaneGeometry(8, 6).rotateX(-Math.PI / 2),
    material("#2d6d8f", { roughness: 0.06, metalness: 0.25, transparent: true, opacity: 0.8 }),
  );
  pond.position.set(37.5, -0.17, 20);
  const towers = drawTowers([...plan.towers, ...edge.south], edge.rest, rng);
  const hotel = drawHotel(plan.hotel, height, rng);
  const arcade = drawArcadeFront(plan.arcade, rng);
  const statue = drawStatue(height);
  const lights = drawTrafficLights(plan.trafficLights, height);
  const cars = drawCars(map);
  const pigeons = drawPigeons(rng);
  const fades = [towers.fade, fading(hotel.group, plan.hotel), fading(arcade, plan.arcade)];
  const group = new Group().add(
    drawGround(map, height, paintStreets(map)),
    drawGrass(map, height, rng, wind, 8),
    ...drawTrees(map, height, rng, { outside: 0, pine: 0 }),
    ...drawSmallThings(map, height, rng),
    pond,
    drawRoadLines(map),
    drawLamps(plan.lamps, height),
    lights.group,
    drawBenches(plan.benches, height),
    towers.group,
    hotel.group,
    arcade,
    drawArcadeSign(height),
    statue.group,
    drawHotDogCart(height),
    cars.group,
    pigeons.group,
  );
  return {
    group,
    height,
    haze: "#c3d2df",
    animate(frame) {
      const time = frame.calm ? 0 : frame.time;
      wind.value = time;
      hotel.animate(time);
      statue.animate(time);
      lights.animate(time);
      cars.animate(frame);
      pigeons.animate(frame);
      for (const fade of fades) fade(frame);
    },
  };
}
