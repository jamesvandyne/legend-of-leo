import { describe, expect, it } from "vitest";
import { createWorld3d, NO_INPUT, stepWorld3d } from "../../src/world3d/rules";
import { doorOf } from "../../src/world3d/rules/buildings";
import { fits, isOpen, squareAt } from "../../src/world3d/rules/map";
import { getPlace } from "../../src/world3d/rules/places";
import { outsideShop, SHOPS, townPlan, type Shop } from "../../src/world3d/rules/places/town";
import { LEO_RADIUS } from "../../src/world3d/rules/walk";

const { map, houses, lamps } = townPlan();
const shops = Object.keys(SHOPS) as Shop[];

describe("Maple Town", () => {
  it("has a building for every shop, with its door to the south", () => {
    for (const shop of shops) expect(houses.find((h) => h.shop === shop), shop).toMatchObject({ front: "south" });
  });

  it("keeps every shop's door clear, open or not", () => {
    for (const house of houses.filter((h) => h.shop)) {
      const door = doorOf(house);
      expect(fits(map, door.x, door.z, LEO_RADIUS), house.shop!).toBe(true);
      const out = outsideShop(house.shop!);
      expect(fits(map, out.x, out.z, LEO_RADIUS), house.shop!).toBe(true);
    }
  });

  it("leaves room for the playground and the stones still to come", () => {
    for (const [x, z] of [[36, 13], [37, 13], [44, 13], [46, 13], [36, 16], [36, 18], [45, 17], [46, 18]])
      expect(isOpen(map, squareAt(map, x, z))).toBe(true);
    for (const x of [25.5, 28.5]) expect(fits(map, x, 23.5, LEO_RADIUS)).toBe(true);
  });

  it("has lamps along its pavements", () => {
    expect(lamps.length).toBeGreaterThan(30);
    for (const l of lamps) expect(map.ground[squareAt(map, l.x, l.z)]).toBe("pavement");
  });

  it("is a walk from the forest to Leo's room and back", () => {
    let world = createWorld3d("forest");
    /** Walk one way until he is somewhere else. */
    const walk = (x: number, z: number) => {
      const from = world.place;
      for (let i = 0; i < 40 && world.place === from; i++) world = stepWorld3d(world, { ...NO_INPUT, x, z }, 0.05).state;
      return world.place.id;
    };
    expect(walk(-1, 0)).toBe("town");
    expect(walk(0, -1)).toBe("home");
    world = stepWorld3d(world, { ...NO_INPUT, z: -1 }, 0.3).state;
    expect(walk(0, 1)).toBe("town");
    expect(world.leo).toMatchObject(outsideShop("home"));
  });

  it("is worked out once", () => {
    expect(getPlace("town")).toBe(getPlace("town"));
    expect(townPlan()).toBe(townPlan());
  });
});
