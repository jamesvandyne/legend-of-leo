import { describe, expect, it } from "vitest";
import { createWorld3d, NO_INPUT, stepWorld3d, type World3dState } from "../../src/world3d/rules";
import { isOpen, reachableFrom, squareAt } from "../../src/world3d/rules/map";
import { seededRng } from "../../src/world3d/rules/noise";
import { cityEdge, cityPlan } from "../../src/world3d/rules/places/city";
import { landPigeon, stepPigeon, type Pigeon } from "../../src/world3d/view/city/pigeons";
import { cityLanes, driveCars, parkCars, signalAt, type Car } from "../../src/world3d/view/city/traffic";
import { hides } from "../../src/world3d/view/hiding";

const plan = cityPlan();
const { map, towers, hotel, arcade } = plan;
const nobody = { x: -99, z: -99 };

describe("the city's map", () => {
  it("lets Leo reach every open square", () => {
    const reachable = reachableFrom(map, map.start);
    expect(map.things.flatMap((_, i) => (isOpen(map, i) && !reachable.has(i) ? [i] : []))).toEqual([]);
  });

  it("has a wall under every building, and only there", () => {
    const covered = new Set<number>();
    for (const t of [...towers, hotel, arcade])
      for (let z = t.z; z < t.z + t.depth; z++) for (let x = t.x; x < t.x + t.width; x++) covered.add(squareAt(map, x, z));
    const edge = (i: number) => i % 64 < 2 || i % 64 > 61 || i < 128 || i >= 46 * 64;
    expect(map.things.flatMap((t, i) => (t === "building" && !edge(i) ? [i] : []))).toEqual([...covered].sort((a, b) => a - b));
  });

  it("has the arcade's door on the pavement", () => {
    const front = { x: arcade.x + arcade.width / 2, z: arcade.z + arcade.depth };
    expect(front).toEqual({ x: 22.5, z: 37 });
    expect(isOpen(map, squareAt(map, front.x, front.z + 0.4))).toBe(true);
  });
});

describe("the hotel", () => {
  const walk = (state: World3dState, x: number, z: number, seconds: number) => stepWorld3d(state, { ...NO_INPUT, x, z }, seconds).state;

  it("goes up by the stairs and down by the lift, and the other way round", () => {
    let world = walk(createWorld3d("lobby", { x: 14.5, z: 11, face: Math.PI }), 0, -1, 1);
    // Halfway up, he can't step off the side.
    expect(walk(world, -1, 0, 1).leo.x).toBeGreaterThan(13.2);
    world = walk(world, 0, -1, 1.35);
    expect(world.place.id).toBe("suite");

    world = walk({ ...world, leo: { ...world.leo, x: 12, z: 3 }, exitsOpen: true }, 0, -1, 0.35);
    expect(world.place.id).toBe("lobby");
    expect(world.leo.x).toBe(4.75);
    world = walk(walk(world, 0, 1, 0.2), 0, -1, 0.5);
    expect(world.place.id).toBe("suite");

    world = walk({ ...world, leo: { ...world.leo, x: 7, z: 9 }, exitsOpen: true }, 0, 1, 0.4);
    expect(world.place.id).toBe("lobby");
    expect(world.leo.x).toBe(14.5);
  });
});

describe("traffic", () => {
  const lanes = cityLanes(map);
  const drive = (cars: Car[], seconds: number, walkers = [nobody], from = 0) => {
    for (let t = 0; t < seconds; t += 0.05) cars = driveCars(cars, 0.05, from + t, walkers);
    return cars;
  };
  const inside = ({ lane, at }: Car) => ({ [lane.along]: at, [lane.along === "x" ? "z" : "x"]: lane.across }) as { x: number; z: number };
  const touching = (cars: Car[]) =>
    cars.some((a, i) =>
      cars.slice(i + 1).some((b) => {
        const [p, q] = [inside(a), inside(b)];
        const size = (c: Car, along: string) => (c.lane.along === along ? 0.65 : 0.31);
        return Math.abs(p.x - q.x) < size(a, "x") + size(b, "x") && Math.abs(p.z - q.z) < size(a, "z") + size(b, "z");
      }),
    );

  it("drives on roads", () => {
    for (const car of parkCars(lanes)) {
      const { x, z } = inside(car);
      expect(map.ground[squareAt(map, x, z)]).toBe("road");
    }
  });

  it("only ever lets one way go", () => {
    for (let t = 0; t < 30; t += 0.1) expect([signalAt(t, "x"), signalAt(t, "z")]).toContain("stop");
  });

  it("keeps moving, and never crashes", () => {
    let cars = parkCars(lanes);
    expect(touching(cars)).toBe(false);
    const gone = cars.map(() => 0);
    for (let t = 0; t < 120; t += 0.05) {
      cars = driveCars(cars, 0.05, t, [nobody]);
      cars.forEach((c, i) => (gone[i] += c.speed * 0.05));
      if (touching(cars)) throw new Error(`Crashed after ${t} seconds`);
    }
    expect(Math.min(...gone)).toBeGreaterThan(80);
  });

  it("stops for Leo, and goes on when he has gone", () => {
    const lane = lanes[0];
    const leo = { x: 20, z: lane.across };
    const stopped = drive([{ lane, at: 14, speed: 3.2 }], 6, [leo]);
    expect(stopped[0].speed).toBeLessThan(0.01);
    expect(leo.x - stopped[0].at).toBeGreaterThan(1);
    expect(drive(stopped, 2)[0].at).toBeGreaterThan(20);
  });
});

describe("pigeons", () => {
  const start = landPigeon(seededRng(3));
  const play = (pigeon: Pigeon, seconds: number, walker = nobody, calm = false) => {
    const rng = seededRng(4);
    for (let t = 0; t < seconds; t += 0.05) pigeon = stepPigeon(pigeon, 0.05, [walker], calm, rng);
    return pigeon;
  };

  it("fly off when Leo comes near, and land again later", () => {
    const leo = { x: start.x + 1, z: start.z };
    expect(play(start, 1, leo)).toMatchObject({ doing: "flying" });
    expect(play(start, 1, leo).x).toBeLessThan(start.x);
    expect(play(start, 3, leo).doing).toBe("away");
    expect(play(start, 12, leo).doing).not.toBe("away");
  });

  it("stay on the plaza, and stay put when calm", () => {
    const later = play(start, 60);
    expect(later.doing).toBe("pecking");
    expect(map.ground[squareAt(map, later.x, later.z)]).toBe("plaza");
    expect(play(start, 60, nobody, true)).toMatchObject({ x: start.x, z: start.z, face: start.face });
  });
});

describe("hides", () => {
  const block = { x: 10, z: 10, width: 4, depth: 4, tall: 6 };
  const leoAt = (x: number, z: number) => hides(block, { x, y: 9.2, z: z + 9.4 }, { x, y: 0, z });

  it("is true for a building in front of him, but not behind or beside", () => {
    expect(leoAt(12, 9)).toBe(true);
    expect(leoAt(12, 14.4)).toBe(false);
    expect(leoAt(9.5, 12)).toBe(false);
    expect(leoAt(14.5, 12)).toBe(false);
  });

  it("is false where the camera sees him over the top", () => {
    expect(leoAt(12, 3)).toBe(false);
    expect(hides({ ...block, tall: 1.6 }, { x: 12, y: 9.2, z: 17 }, { x: 12, y: 0, z: 7.5 })).toBe(false);
  });

  it("reaches a little past the corners when he is behind it", () => {
    expect(leoAt(9, 9)).toBe(true);
    expect(leoAt(8, 9)).toBe(false);
  });

  it("never needs the city's far edges to fade", () => {
    // Moved out by what `hides` adds round the corners, to ask only about Leo himself.
    const rest = cityEdge().rest.map((t) => ({ ...t, x: t.x + (t.x < 32 ? -1.05 : 1.05) }));
    for (const square of reachableFrom(map, map.start)) {
      const x = (square % map.width) + 0.5;
      const z = Math.floor(square / map.width) + 0.5;
      const camera = { x: Math.max(4, Math.min(60, x)), y: 9.2, z: Math.max(5, Math.min(46, z)) + 9.4 };
      expect(rest.some((t) => t.z > z && hides(t, camera, { x, y: 0, z }))).toBe(false);
    }
  });
});
