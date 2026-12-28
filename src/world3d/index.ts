// The 3D world: Leo walks around places seen from above. main.ts opens it
// as one more screen and gives it the game's clock. The scene is made the
// first time it is opened and kept, so coming back is quick and he is where
// he was.

import type { Sound } from "../sound/synth";
import type { Progress } from "../world/progress";
import { bindControls, type TouchParts } from "./controls";
import { createWorld3d, goTo, NO_INPUT, stepWorld3d, type FoeKind, type Input, type PlaceId, type ScreenId, type World3dEvent, type World3dState } from "./rules";
import { startBattle } from "./rules/battle";
import { spendGems } from "./rules/purse";
import { leaveFair, type FairResult } from "./rules/fair";
import { cuesFor3d, tuneFor } from "./sound";
import { createSceneView, type SceneView } from "./view/scene";

export interface World3d {
  /** Show the world. False if this device can't draw it. */
  open(now: number): boolean;
  close(): void;
  /** Play up to a moment of the game's clock, and draw it. */
  frame(now: number): void;
  /** The gems Leo has. */
  gems(): number;
  /** Spend some of them. False, and none are spent, if he hasn't enough. */
  pay(price: number): boolean;
}

/** The canvas, and the box around it that words go in. */
export interface Stage {
  readonly stage: HTMLElement;
  readonly canvas: HTMLCanvasElement;
}

/** Its effects and music go to `sound`, and `openScreen` puts up a game that
 *  covers the world, such as the bakery. `progress` gives what is saved now,
 *  for places that show some of it, and `won` is told how each round at the
 *  Toy Shop went, to save it. */
export function createWorld3dScreen(
  { stage, canvas }: Stage,
  touch: TouchParts,
  sound: Pick<Sound, "play" | "music">,
  openScreen: (screen: ScreenId) => void,
  reducedMotion: () => boolean,
  progress: () => Progress,
  won: (result: FairResult) => void,
): World3d {
  let isOpen = false;
  let state = createWorld3d();
  let view: SceneView | undefined;
  let last = 0;
  /** Pressed on the picture itself, for the next frame. */
  let pressed: Partial<Input> = {};
  const controls = bindControls(window, touch, () => isOpen);
  window.addEventListener("resize", () => {
    if (isOpen) view?.resize();
  });

  /** Play some seconds and draw the end of them. */
  const play = (input: Input, seconds: number) => {
    const next = stepWorld3d(state, input, seconds);
    state = next.state;
    view!.draw(state, next.events, seconds);
    return next.events;
  };
  const hear = (events: readonly World3dEvent[]) => {
    for (const cue of cuesFor3d(events)) sound.play(cue);
    sound.music(tuneFor(state));
  };
  const saveWins = (events: readonly World3dEvent[]) => {
    for (const e of events) if (e.type === "fairOver") won(e.result);
  };
  const openScreens = (events: readonly World3dEvent[]) => {
    for (const e of events) if (e.type === "opened") openScreen(e.screen);
  };

  // On the dev server only: look at any place without walking there, and
  // play many seconds at once. See .scratch/3d-world/building.md.
  let held = false;
  if (import.meta.env.DEV)
    Object.assign(window, {
      world3d: {
        hold: (on = true) => (held = on),
        run: (seconds: number, input: Partial<Input> = {}) => {
          const events: World3dEvent[] = [];
          for (let left = seconds; left > 1e-6; left -= 0.05) {
            const next = stepWorld3d(state, { ...NO_INPUT, ...input }, Math.min(left, 0.05));
            input = { ...input, jump: false, swing: false, grab: false, answer: undefined };
            state = next.state;
            events.push(...next.events);
          }
          view!.draw(state, events, 0.05);
          hear(events);
          saveWins(events);
          openScreens(events);
          return events;
        },
        go: (id: PlaceId, x?: number, z?: number, face = 0) => {
          const at = createWorld3d(id).leo;
          state = goTo(state, id, { x: x ?? at.x, z: z ?? at.z, face });
          view!.draw(state, [], 1);
        },
        battle: (kind: FoeKind) => {
          state = startBattle(state, kind, () => {});
        },
        get state() {
          return state;
        },
        set: (change: (s: World3dState) => World3dState) => {
          state = change(state);
          view!.draw(state, [], 0.001);
        },
      },
    });

  return {
    open(now) {
      if (!view) {
        try {
          view = createSceneView(canvas, stage, reducedMotion(), progress, (input) => (pressed = { ...pressed, ...input }));
        } catch (e) {
          console.warn("The 3D world can't be drawn here.", e);
          return false;
        }
      }
      isOpen = true;
      last = now;
      state = { ...state, player: { grades: progress().grades, calm: reducedMotion() } };
      view.resize();
      // Left with a question or "Try again" up, it is ready to answer.
      stage.querySelector<HTMLElement>(".lost3d:not([hidden]) button,.bite3d:not([hidden]),.battle3d:not([hidden])")?.focus();
      sound.music(tuneFor(state));
      return true;
    },
    close() {
      isOpen = false;
      pressed = {};
      // Nothing is left half played, for when he comes back.
      state = leaveFair(state);
      controls.release();
    },
    frame(now) {
      if (!isOpen || held) return;
      const seconds = (now - last) / 1000;
      last = now;
      if (seconds <= 0) return;
      const input = { ...controls.read(), ...pressed };
      pressed = {};
      const events = play(input, seconds);
      hear(events);
      saveWins(events);
      // Last, since it leaves the 3D world, and the screen has its own music.
      openScreens(events);
    },
    gems: () => state.gems,
    pay(price) {
      const paid = spendGems(state, price);
      state = paid ?? state;
      return paid !== null;
    },
  };
}
