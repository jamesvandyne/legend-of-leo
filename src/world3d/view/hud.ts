// The words over the 3D picture: a message at the top, and what the grab
// button does here at the bottom. HTML, so it stays sharp and readable.

import { inline, stacked } from "../../text";
import { hintFor } from "../hints";
import { messageFor3d } from "../messages";
import type { Frame } from "./types";

const MESSAGE_SECONDS = 2.6;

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
  const night = add("night3d");
  night.hidden = false;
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
      message.hidden = left <= 0 || state.lost || state.battle !== null;

      night.classList.toggle("on", state.sleep !== null);
      const here = hintFor(state);
      const says = here ? `<kbd>E</kbd> ${inline(here)}` : "";
      if (says !== hinted) hint.innerHTML = hinted = says;
      hint.hidden = !says;
    },
  };
}
