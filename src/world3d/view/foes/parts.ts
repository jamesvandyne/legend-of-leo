// What several monsters have.

import { MeshStandardMaterial, SphereGeometry } from "three";
import { color } from "../make";

export const RED_EYE = new SphereGeometry(0.045, 8, 6);
export const redEyes = new MeshStandardMaterial({ color: color("#ff3b2a"), emissive: color("#ff2a1a"), emissiveIntensity: 1.6 });
