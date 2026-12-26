// The city's taxis, cars and pigeons. How they move is in traffic.ts and
// pigeons.ts.

import { BoxGeometry, type BufferGeometry, ConeGeometry, CylinderGeometry, DynamicDrawUsage, Group, InstancedMesh, type Material, Object3D, SphereGeometry } from "three";
import type { Rng } from "../../../rng";
import type { WorldMap } from "../../rules";
import { joined, tinted } from "../bake";
import { color, material, shadowed } from "../make";
import type { Frame } from "../types";
import { landPigeon, stepPigeon } from "./pigeons";
import { cityLanes, driveCars, parkCars } from "./traffic";

const TAXI = "#f6c90e";
const PAINTS = [TAXI, TAXI, TAXI, "#3f6fb5", "#c0392b", "#f2f2f2"];
const BIRDS = 7;

/** Copies of one shape that move. */
function copies(shape: BufferGeometry, mat: Material, count: number): InstancedMesh {
  const mesh = new InstancedMesh(shape, mat, count);
  mesh.instanceMatrix.setUsage(DynamicDrawUsage);
  mesh.frustumCulled = false;
  return mesh;
}

const block = (width: number, height: number, depth: number, x: number, y: number, z: number) =>
  new BoxGeometry(width, height, depth).translate(x, y, z);

export function drawCars(map: WorldMap): { group: Group; animate(frame: Frame): void } {
  let cars = parkCars(cityLanes(map));
  const paints = cars.map((_, i) => PAINTS[(i * 5 + Math.floor(i / 3)) % PAINTS.length]);
  const taxis = paints.flatMap((p, i) => (p === TAXI ? [i] : []));

  // Facing east.
  const glass = color("#26323e");
  const tyre = color("#1d1d1d");
  const lamp = color("#fff8d6");
  const body = shadowed(
    copies(joined([block(1.3, 0.32, 0.62, 0, 0.3, 0), block(0.66, 0.04, 0.5, -0.05, 0.72, 0)]), material("#ffffff", { roughness: 0.35, metalness: 0.2 }), cars.length),
  );
  paints.forEach((p, i) => body.setColorAt(i, color(p)));
  const wheels = [-0.42, 0.42].flatMap((x) =>
    [-0.3, 0.3].map((z) => tinted(new CylinderGeometry(0.13, 0.13, 0.1, 12).rotateX(Math.PI / 2).translate(x, 0.13, z), tyre)),
  );
  const lamps = [-0.2, 0.2].map((z) => tinted(block(0.04, 0.07, 0.1, 0.66, 0.32, z), lamp));
  const trim = shadowed(
    copies(joined([tinted(block(0.72, 0.26, 0.56, -0.05, 0.58, 0), glass), ...wheels, ...lamps]), material("#ffffff", { vertexColors: true, roughness: 0.3 }), cars.length),
  );
  const sign = copies(block(0.28, 0.1, 0.14, -0.05, 0.79, 0), material("#ffffff", { emissive: color("#ffe08a"), emissiveIntensity: 0.5 }), taxis.length);
  const at = new Object3D();
  const place = () => {
    cars.forEach(({ lane, at: far }, i) => {
      const east = lane.along === "x";
      at.position.set(east ? far : lane.across, 0, east ? lane.across : far);
      at.rotation.y = east ? (lane.heading > 0 ? 0 : Math.PI) : (-lane.heading * Math.PI) / 2;
      at.updateMatrix();
      body.setMatrixAt(i, at.matrix);
      trim.setMatrixAt(i, at.matrix);
      const taxi = taxis.indexOf(i);
      if (taxi >= 0) sign.setMatrixAt(taxi, at.matrix);
    });
    for (const mesh of [body, trim, sign]) mesh.instanceMatrix.needsUpdate = true;
  };
  place();
  return {
    group: new Group().add(body, trim, sign),
    animate({ state, seconds, time, calm }) {
      if (calm) return;
      cars = driveCars(cars, seconds, time, [state.leo, state.sophie]);
      place();
    },
  };
}

export function drawPigeons(rng: Rng): { group: Group; animate(frame: Frame): void } {
  let pigeons = Array.from({ length: BIRDS }, () => landPigeon(rng));
  const grey = color("#8a8f99");
  const feathers = material("#ffffff", { vertexColors: true, roughness: 0.9 });
  const bodies = shadowed(copies(tinted(new SphereGeometry(0.1, 10, 8).scale(1, 0.85, 1.5).translate(0, 0.1, 0), grey), feathers, BIRDS));
  const heads = copies(
    joined([
      tinted(new SphereGeometry(0.06, 8, 6), color("#5d6470")),
      tinted(new SphereGeometry(0.03, 6, 4).translate(0, -0.05, -0.02), color("#4f8f7a")),
      tinted(new ConeGeometry(0.018, 0.06, 5).rotateX(Math.PI / 2).translate(0, 0, 0.07), color("#e0a040")),
    ]),
    feathers,
    BIRDS,
  );
  const wings = copies(tinted(new BoxGeometry(0.2, 0.02, 0.12), grey), feathers, BIRDS * 2);

  // One pigeon's joints, moved to each in turn.
  const root = new Object3D();
  root.rotation.order = "YXZ";
  const head = new Object3D();
  head.position.set(0, 0.2, 0.12);
  const wing = [-1, 1].map((side) => {
    const o = new Object3D();
    o.position.set(side * 0.1, 0.14, 0);
    return o;
  });
  root.add(head, ...wing);
  return {
    group: new Group().add(bodies, heads, wings),
    animate({ state, seconds, time, calm, height }) {
      pigeons = pigeons.map((p) => stepPigeon(p, seconds, [state.leo, state.sophie], calm, rng));
      pigeons.forEach((p, i) => {
        root.position.set(p.x, height(p.x, p.z) + p.up, p.z);
        root.rotation.y = p.face;
        root.scale.setScalar(p.doing === "away" ? 0 : 1);
        head.rotation.x = p.doing === "pecking" && !calm ? Math.max(0, Math.sin(p.since * 5)) * 0.9 : 0;
        const flap = p.doing === "flying" ? Math.sin(time * 30) * 0.9 : 0;
        wing[0].rotation.z = -flap;
        wing[1].rotation.z = flap;
        root.updateMatrixWorld(true);
        bodies.setMatrixAt(i, root.matrixWorld);
        heads.setMatrixAt(i, head.matrixWorld);
        wing.forEach((w, k) => wings.setMatrixAt(i * 2 + k, w.matrixWorld));
      });
      for (const mesh of [bodies, heads, wings]) mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
