// The question that blocks the King Cobra's bite, over the picture: four big
// buttons, for a tap, a click or the keys 1 to 4, and a bar that runs down.

import { stacked, toPlain } from "../../text";
import { strings3d } from "../../text/world3d";
import type { Input } from "../rules";
import { BITE_SECONDS, isRight, READY_SECONDS, type Bite } from "../rules/bite";
import type { Frame } from "./types";

const DIGIT = /^(?:Digit|Numpad)([1-4])$/;

export function createBitePanel(stage: HTMLElement, press: (input: Partial<Input>) => void): { draw(frame: Frame): void } {
  const panel = document.createElement("div");
  panel.className = "bite3d";
  panel.hidden = true;
  panel.tabIndex = -1;
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-modal", "true");
  panel.setAttribute("aria-labelledby", "bite3d-title");
  panel.setAttribute("aria-describedby", "bite3d-question");
  panel.innerHTML = `<div class="box"><p id="bite3d-title" aria-live="assertive"></p><p id="bite3d-question"></p><div class="answers"></div><div class="left" role="progressbar" aria-valuemin="0" aria-valuemax="${BITE_SECONDS}" aria-label="${toPlain(strings3d.desert.timeLeft.en)}"><i></i></div></div>`;
  const [title, question] = Array.from(panel.querySelectorAll("p"));
  const time = panel.querySelector<HTMLElement>(".left")!;
  const bar = panel.querySelector("i")!;
  const buttons = [0, 1, 2, 3].map((i) => {
    const button = document.createElement("button");
    button.type = "button";
    button.onclick = () => press({ answer: i });
    panel.querySelector(".answers")!.append(button);
    return button;
  });
  stage.append(panel);

  /** Not when the whole 3D world is hidden, either. */
  const isUp = () => !panel.hidden && stage.offsetParent !== null;
  window.addEventListener("keydown", (e) => {
    const digit = DIGIT.exec(e.code);
    if (!digit || !isUp() || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    press({ answer: Number(digit[1]) - 1 });
  });
  panel.addEventListener("keydown", (e) => {
    const at = buttons.indexOf(e.target as HTMLButtonElement);
    const pressing = e.key === " " || e.key === "Enter";
    // A key still held from the fight presses nothing, and keys don't
    // scroll the page. The fight's own keys don't hear a button's.
    if (pressing && (at < 0 || e.repeat)) e.preventDefault();
    if (pressing) e.stopPropagation();
    if (e.key === "Tab") {
      // It stays among the four.
      e.preventDefault();
      buttons[(at + (e.shiftKey ? (at < 0 ? 4 : 3) : 1)) % 4].focus();
    }
    if (e.repeat || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
    buttons[at < 0 ? 0 : (at + (e.key === "ArrowRight" ? 1 : 3)) % 4].focus();
  });

  let shown: Bite | null = null;
  const fill = (bite: Bite) => {
    const { picked, choices, answer } = bite;
    const text = strings3d.desert;
    title.innerHTML = stacked(picked === null ? text.bites : isRight(bite) ? text.blockedNow : picked === "late" ? text.lateNow : text.wrongNow);
    question.textContent = picked === null ? bite.question : bite.fact;
    panel.classList.toggle("over", picked !== null);
    buttons.forEach((button, i) => {
      button.innerHTML = `${choices[i]}<small aria-hidden="true">${i + 1}</small>`;
      button.className = picked === null ? "" : choices[i] === answer ? "right" : i === picked ? "wrong" : "";
      button.setAttribute("aria-disabled", String(picked !== null));
    });
  };

  return {
    draw({ state: { bite } }) {
      if (bite?.question !== shown?.question || bite?.picked !== shown?.picked) {
        if (bite) fill(bite);
        panel.hidden = !bite;
        // The panel itself, not a button, so a stray key can't answer.
        if (bite && !shown) panel.focus();
        else if (!bite && panel.contains(document.activeElement)) (document.activeElement as HTMLElement).blur();
      }
      shown = bite;
      if (!bite || bite.picked !== null) return;
      const left = Math.max(0, BITE_SECONDS - bite.time);
      panel.classList.toggle("ready", bite.time >= READY_SECONDS);
      bar.style.width = `${(left / BITE_SECONDS) * 100}%`;
      const seconds = String(Math.ceil(left));
      if (time.getAttribute("aria-valuenow") !== seconds) time.setAttribute("aria-valuenow", seconds);
    },
  };
}
