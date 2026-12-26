// How the parts of the 3D picture fit together.

import type { Group, PerspectiveCamera } from "three";
import type { Progress } from "../../world/progress";
import type { World3dEvent, World3dState } from "../rules";
import type { Height } from "./land";

/** One moment to draw. */
export interface Frame {
  readonly state: World3dState;
  /** What just happened. */
  readonly events: readonly World3dEvent[];
  /** Since the last one. */
  readonly seconds: number;
  /** Since the scene was made. */
  readonly time: number;
  /** For players who asked for less motion: nothing sways or drifts. */
  readonly calm: boolean;
  /** How high the ground is in this place. */
  readonly height: Height;
  readonly camera: PerspectiveCamera;
  /** What is saved, such as the kanji built at the workshop. */
  readonly progress: Progress;
}

/** A place's own look, made the first time Leo goes there. Only the one he
 *  is in is shown. */
export interface PlaceView {
  readonly group: Group;
  readonly height: Height;
  /** The sky, and what far things fade into. */
  readonly haze: string;
  /** Move what moves by itself. */
  animate?(frame: Frame): void;
}

/** Something drawn in every place: Leo, Sophie, monsters... */
export interface Layer {
  readonly group: Group;
  draw(frame: Frame): void;
}
