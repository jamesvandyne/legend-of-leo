import type { MeshStandardMaterial } from "three";
import type { Foe } from "../../rules";
import type { Kept } from "../keep";
import type { Frame } from "../types";

/** One monster's body. Its place and height above the ground are set for it;
 *  `pose` does the rest. */
export interface FoeLook extends Kept {
  /** These go white when it is hit. */
  readonly skins: readonly MeshStandardMaterial[];
  pose(foe: Foe, frame: Frame): void;
}
