// The 3D world: Leo walks around a forest seen from above. main.ts opens it
// as one more screen and gives it the game's clock. The scene is made the
// first time it is opened and kept, so coming back is quick and he is where
// he was.

import { bindControls, type TouchParts } from "./controls";
import { createWorld3d, forestMap, stepWorld3d, type World3dState } from "./rules";
import { createSceneView, type SceneView } from "./view/scene";

export interface World3d {
  /** Show the world. False if this device can't draw it. */
  open(now: number): boolean;
  close(): void;
  /** Play up to a moment of the game's clock, and draw it. */
  frame(now: number): void;
}

export function createWorld3dScreen(canvas: HTMLCanvasElement, touch: TouchParts, reducedMotion: () => boolean): World3d {
  let isOpen = false;
  let state: World3dState | undefined;
  let view: SceneView | undefined;
  let last = 0;
  const controls = bindControls(window, touch, () => isOpen);
  window.addEventListener("resize", () => {
    if (isOpen) view?.resize();
  });

  return {
    open(now) {
      if (!view) {
        state = createWorld3d(forestMap());
        try {
          view = createSceneView(canvas, state, reducedMotion());
        } catch (e) {
          console.warn("The 3D world can't be drawn here.", e);
          return false;
        }
      }
      isOpen = true;
      last = now;
      view.resize();
      return true;
    },
    close() {
      isOpen = false;
      controls.release();
    },
    frame(now) {
      if (!isOpen || !view || !state) return;
      const seconds = (now - last) / 1000;
      last = now;
      const next = stepWorld3d(state, controls.read(), seconds);
      state = next.state;
      view.draw(state, next.events, seconds);
    },
  };
}
