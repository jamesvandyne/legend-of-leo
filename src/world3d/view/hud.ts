// The words over the 3D picture: a message at the top, and what the grab
// button does here at the bottom. HTML, so it stays sharp and readable.

import { inline, stacked, type Bilingual } from "../../text";
import { strings3d } from "../../text/world3d";
import { messageFor3d } from "../messages";
import { isSwimming, looseNear, stationNear, type World3dState } from "../rules";
import type { Frame } from "./types";

const MESSAGE_SECONDS = 2.6;

/** What the grab button does here, or null if nothing. */
function grabDoes(state: World3dState): Bilingual | null {
  const { leo, lost } = state;
  if (leo.busy || lost || isSwimming(leo)) return null;
  if (leo.carry) return strings3d.throwIt;
  return stationNear(state)?.hint ?? (looseNear(state) ? strings3d.pickUp : null);
}

export interface Hud {
  draw(frame: Frame): void;
}

export function createHud(stage: HTMLElement): Hud {
  const add = (className: string) => {
    const el = document.createElement("div");
    el.className = className;
    el.hidden = true;
    stage.append(el);
    return el;
  };
  const fade = add("fade3d");
  fade.hidden = false;
  fade.onanimationend = () => fade.classList.remove("now");
  const message = add("message3d");
  message.setAttribute("aria-live", "polite");
  const hint = add("hint3d");
  let left = 0;
  let hinted = "";

  return {
    draw({ state, events, seconds, calm }) {
      // The new place comes up out of the dark.
      if (!calm && events.some((e) => e.type === "arrived")) fade.classList.add("now");
      for (const event of events) {
        const says = messageFor3d(event, state);
        if (!says) continue;
        message.innerHTML = stacked(says);
        left = MESSAGE_SECONDS;
      }
      left -= seconds;
      message.hidden = left <= 0 || state.lost;

      const does = grabDoes(state);
      const says = does ? `<kbd>E</kbd> ${inline(does)}` : "";
      if (says !== hinted) hint.innerHTML = hinted = says;
      hint.hidden = !says;
    },
  };
}
