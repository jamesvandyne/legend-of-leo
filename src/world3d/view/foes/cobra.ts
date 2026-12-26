// The King Cobra, drawn by the game's first player: a coil with dark bands
// and a pointed tail, a tall neck with a thick band, a wide hood with a pale
// oval, two dark eyes, a smile and a forked tongue.

import { CatmullRomCurve3, ConeGeometry, CylinderGeometry, Group, SphereGeometry, TorusGeometry, TubeGeometry, Vector3 } from "three";
import { bake } from "../bake";
import { material, part } from "../make";
import type { FoeLook } from "./types";

/** How far he leans in each mood, and how quickly he gets there. */
const LEANS: Record<string, readonly [lean: number, speed: number]> = {
  walk: [0, 4],
  rear: [-0.45, 8],
  bite: [1.05, 18],
  back: [0, 5],
  dizzy: [-0.2, 3],
};

export function drawCobra(): FoeLook {
  const group = new Group();
  const skin = material("#d6cdb2", { roughness: 0.6 });
  const band = material("#2b2724", { roughness: 0.7 });
  const pale = material("#f3ead2", { roughness: 0.6 });
  const joint = (parent: Group, x: number, y: number, z: number) => {
    const made = new Group();
    made.position.set(x, y, z);
    parent.add(made);
    return made;
  };
  const tube = (parent: Group, along: readonly Vector3[], steps: number, wide: number, look: typeof skin) =>
    part(parent, new TubeGeometry(new CatmullRomCurve3([...along]), steps, wide, 12, false), look, 0, 0, 0);

  // The coil winds in from the tail to the middle.
  const coil = new Group();
  const turns = Array.from({ length: 61 }, (_, i) => {
    const t = i / 60;
    const a = t * Math.PI * 3.4 + 0.6;
    const r = 1.25 - t * 0.55;
    return new Vector3(Math.sin(a) * r, 0.24 + t * 0.08, Math.cos(a) * r);
  }).reverse();
  const curve = new CatmullRomCurve3(turns);
  tube(coil, turns, 90, 0.27, skin);
  const end = curve.getPoint(0);
  const way = curve.getTangent(0);
  const tail = part(coil, new ConeGeometry(0.27, 0.9, 12), skin, 0, 0, 0);
  tail.position.copy(end).addScaledVector(way, -0.42);
  tail.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), way.clone().negate());
  for (const t of [0.08, 0.25, 0.42, 0.6, 0.78, 0.93]) tube(coil, [t - 0.02, t, t + 0.02].map((k) => curve.getPoint(k)), 6, 0.285, band);
  group.add(bake(coil));

  // His neck rises from the middle of the coil, and bends forward to bite.
  const neck = joint(group, 0, 0.3, 0.15);
  const throat = new Group();
  tube(throat, [new Vector3(0, 0, 0), new Vector3(0, 0.6, -0.05), new Vector3(0, 1.2, 0.02), new Vector3(0, 1.7, 0.05)], 20, 0.26, skin);
  part(throat, new CylinderGeometry(0.29, 0.29, 0.45, 14), band, 0, 1.05, 0);
  part(throat, new CylinderGeometry(0.275, 0.275, 0.12, 14), band, 0, 0.45, 0);
  neck.add(bake(throat));

  const head = joint(neck, 0, 1.75, 0.05);
  const hood = part(head, new SphereGeometry(1, 20, 16), skin, 0, 0.45, 0);
  hood.scale.set(0.62, 0.85, 0.22);
  const face = new Group();
  part(face, new SphereGeometry(1, 18, 12), pale, 0, 0.33, 0.19).scale.set(0.36, 0.26, 0.06);
  part(face, new TorusGeometry(1, 0.06, 6, 28), band, 0, 0.33, 0.24).scale.set(0.36, 0.26, 0.3);
  part(face, new SphereGeometry(1, 16, 12), skin, 0, 0.98, 0.12).scale.set(0.42, 0.34, 0.38);
  const dark = material("#1a1a1a", { roughness: 0.2 });
  const white = material("#ffffff", { roughness: 0.3 });
  for (const side of [-1, 1]) {
    part(face, new SphereGeometry(0.07, 10, 8), dark, side * 0.14, 1.08, 0.45);
    part(face, new SphereGeometry(0.022, 6, 6), white, side * 0.14 + 0.02, 1.11, 0.51);
  }
  part(face, new TorusGeometry(0.22, 0.018, 6, 20, Math.PI * 0.8), band, 0, 1, 0.44).rotation.z = Math.PI * 1.1;
  head.add(bake(face));

  const silver = material("#c9ccd0", { metalness: 0.6, roughness: 0.3 });
  const tongue = new Group();
  part(tongue, new CylinderGeometry(0.018, 0.018, 0.22, 6), silver, 0, -0.04, 0.1).rotation.x = Math.PI / 2 + 0.4;
  for (const side of [-1, 1])
    part(tongue, new CylinderGeometry(0.014, 0.014, 0.1, 6), silver, side * 0.03, -0.1, 0.22).rotation.set(Math.PI / 2 + 0.5, 0, side * 0.5);
  bake(tongue).position.set(0, 0.9, 0.44);
  const fangs = new Group();
  for (const side of [-1, 1]) part(fangs, new ConeGeometry(0.025, 0.1, 6), white, side * 0.08, 0.92, 0.43).rotation.x = Math.PI;
  head.add(tongue, bake(fangs));

  let lean = 0;
  let before = 0;
  return {
    group,
    skins: [skin, band, pale],
    pose({ mood, age }, { calm, seconds: passed }) {
      // By his own age, so he stays as he is while a question is up, except
      // that he finishes his bite.
      const seconds = mood === "bite" ? passed : Math.max(0, age - before);
      before = age;
      const [to, speed] = LEANS[mood] ?? LEANS.walk;
      lean += (to - lean) * Math.min(1, seconds * speed);
      neck.rotation.x = lean;
      const swaying = mood === "walk" || mood === "enter";
      neck.rotation.z = calm ? 0 : swaying ? Math.sin(age * 2.2) * 0.18 : mood === "dizzy" ? Math.sin(age * 12) * 0.1 : 0;
      head.rotation.x = -lean * 0.5;
      tongue.scale.setScalar((age * 3) % 2 < 0.35 || mood === "rear" ? 1 : 0.01);
      tongue.rotation.x = calm ? 0 : Math.sin(age * 40) * 0.2;
      fangs.visible = mood === "bite" || mood === "rear";
      hood.scale.x = mood === "rear" ? 0.72 : 0.62;
    },
  };
}
