import { BoxGeometry, ConeGeometry, CylinderGeometry, Group, Mesh, MeshStandardMaterial, SphereGeometry } from "three";
import { color, material, part } from "../make";
import type { FoeLook } from "./types";

const LEG = new BoxGeometry(0.09, 0.16, 0.1);
const TRUNK = new CylinderGeometry(0.2, 0.27, 0.52, 10);
const FACE = new SphereGeometry(0.13, 10, 8);
const EYE = new SphereGeometry(0.045, 8, 6);
const HAT = new ConeGeometry(0.38, 0.22, 9);
const STEM = new CylinderGeometry(0.015, 0.015, 0.14, 5);
const eyes = new MeshStandardMaterial({ color: color("#ff3b2a"), emissive: color("#ff2a1a"), emissiveIntensity: 1.6 });
const wood = material("#a9764d");

export function drawThornling(): FoeLook {
  const group = new Group();
  const bark = material("#6b4a2e", { roughness: 0.95 });
  const leaf = material("#3f9b3c", { roughness: 0.8 });
  const legs = [-1, 1].map((side) => part(group, LEG, bark, side * 0.1, 0.08, 0));
  part(group, TRUNK, bark, 0, 0.42, 0);
  part(group, FACE, wood, 0, 0.47, 0.15).scale.set(1, 0.8, 0.5);
  for (const side of [-1, 1]) {
    const eye = new Mesh(EYE, eyes);
    eye.position.set(side * 0.065, 0.5, 0.21);
    group.add(eye);
  }
  part(group, HAT, leaf, 0, 0.77, 0);
  part(group, STEM, bark, 0, 0.92, 0);
  return {
    group,
    skins: [bark, leaf],
    pose({ age }) {
      const step = Math.sin(age * 12) * 0.35;
      legs[0].rotation.x = step;
      legs[1].rotation.x = -step;
    },
  };
}
