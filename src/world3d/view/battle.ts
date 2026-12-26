// The words and buttons of a battle, over its stage: what happens, Leo's
// commands, his question, the monster's strength, and the answer that flies
// at it.

import { Vector3 } from "three";
import { inline, stacked, toPlain, type Bilingual } from "../../text";
import { strings3d } from "../../text/world3d";
import type { Input } from "../rules";
import { COMMANDS, damageOf, HIT_AT, READY_SECONDS, WILD_FOES, type Battle } from "../rules/battle";
import { FOE_STANDS, LEO_STANDS } from "../rules/places/arenas";
import type { Spot } from "../rules/types";
import { foeName } from "../messages";
import { onStage } from "./arena";
import { createChoices } from "./choices";
import type { Frame } from "./types";

const MOST_CHOICES = 4;
/** The answer leaves Leo at this moment of "strike". */
const FLIES_AT = 0.1;
const POP_SECONDS = 0.7;

function saying(battle: Battle): Bilingual {
  const { phase, kind, question, time } = battle;
  const text = strings3d.battle;
  switch (phase) {
    case "enter":
      return text.appears(foeName(kind));
    case "choose":
      return text.yourTurn;
    case "ask":
      return question!.attack === "math" ? text.solve : text.read;
    case "strike":
      return time < HIT_AT ? text.right : damageOf(kind, question!.attack) > 1 ? text.strong : text.hit;
    case "miss":
      return text.missed;
    case "hurt":
      return text.hitsBack(foeName(kind));
    case "won":
      return text.won(foeName(kind), WILD_FOES[kind]!.hits);
    case "fled":
      return text.fled;
  }
}

export function createBattlePanel(stage: HTMLElement, press: (input: Partial<Input>) => void): { draw(frame: Frame): void } {
  const panel = document.createElement("div");
  panel.className = "battle3d";
  panel.hidden = true;
  panel.tabIndex = -1;
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-labelledby", "battle3d-says");
  panel.innerHTML = `<div class="foe"><b></b><div role="progressbar" aria-valuemin="0" aria-label="${toPlain(strings3d.battle.strength.en)}"><i></i></div></div><div class="flies" aria-hidden="true"></div><div class="blow" aria-hidden="true"></div><div class="box"><p id="battle3d-says" aria-live="polite"></p><p class="ask" aria-live="polite"></p><div class="answers"></div></div>`;
  const find = (selector: string) => panel.querySelector<HTMLElement>(selector)!;
  const [name, strength, bar, flies, pop, says, ask, row] = [".foe b", ".foe div", ".foe i", ".flies", ".blow", "#battle3d-says", ".ask", ".answers"].map(find);
  const iris = document.createElement("div");
  iris.className = "iris3d";
  iris.onanimationend = () => {
    if (iris.classList.contains("open")) iris.className = "iris3d";
  };
  stage.append(panel, iris);
  const buttons = createChoices(stage, panel, row, MOST_CHOICES, press);

  const spot = new Vector3();
  /** Put a word over a spot on the stage. */
  const putOver = (el: HTMLElement, { camera, height }: Frame, { x, z }: Spot, up: number) => {
    spot.set(x, height(x, z) + up, z).project(camera);
    el.style.transform = `translate(${((spot.x + 1) / 2) * stage.clientWidth}px,${((1 - spot.y) / 2) * stage.clientHeight}px) translate(-50%,-50%)`;
  };

  /** What the words and buttons were last filled for. */
  let filled = "";
  const fill = (battle: Battle) => {
    const { phase, question, picked, kind, hits } = battle;
    // The space is for a low screen, where both are on one line.
    says.innerHTML = stacked(saying(battle)).replace("<br>", " <br>");
    const asks = phase === "ask" || phase === "strike" || phase === "miss";
    ask.hidden = !asks;
    ask.textContent = !asks || !question ? "" : phase === "ask" ? question.ask : question.solved;
    const choosing = phase === "choose";
    const most = WILD_FOES[kind]!.hits;
    name.innerHTML = inline(foeName(kind));
    strength.setAttribute("aria-valuemax", String(most));
    strength.setAttribute("aria-valuenow", String(hits));
    bar.style.width = `${(hits / most) * 100}%`;
    row.hidden = !asks && !choosing;
    row.className = `answers ${choosing ? "commands" : ""}`;
    buttons.forEach((button, i) => {
      const words = choosing ? (COMMANDS[i] ? stacked(strings3d.battle[COMMANDS[i]]) : "") : asks ? (question?.choices[i] ?? "") : "";
      button.hidden = !words;
      button.innerHTML = `${words}<small aria-hidden="true">${i + 1}</small>`;
      const over = asks && phase !== "ask";
      button.className = choosing ? COMMANDS[i] : !over ? "" : i === question?.right ? "right" : i === picked ? "wrong" : "off";
      button.setAttribute("aria-disabled", String(over));
    });
    // His turn starts on a button, but a stray key can't answer a question.
    if (choosing) buttons[0].focus();
    else panel.focus();
  };

  let wasOn = false;
  return {
    draw(frame) {
      const { state, calm } = frame;
      const { battle } = state;
      const on = onStage(state, calm);
      if (!calm && battle && !on && iris.className === "iris3d") iris.className = "iris3d close";
      if (!calm && on !== wasOn) iris.className = "iris3d open";
      // Lost: the panel for that has its own way in.
      if (state.lost) iris.className = "iris3d";
      stage.classList.toggle("battling", battle !== null);
      if (on !== wasOn) {
        panel.hidden = !on;
        if (!on && panel.contains(document.activeElement)) (document.activeElement as HTMLElement).blur();
        if (!on) filled = "";
      }
      wasOn = on;
      if (!battle || !on) return;
      const { phase, time, question, kind, hits } = battle;
      const now = [phase, question?.ask, hits].join();
      if (now !== filled) {
        filled = now;
        fill(battle);
      }
      panel.classList.toggle("ready", time >= READY_SECONDS);

      const flown = phase === "strike" && !calm ? (time - FLIES_AT) / (HIT_AT - FLIES_AT) : -1;
      flies.hidden = flown < 0 || flown >= 1;
      if (!flies.hidden && question) {
        flies.textContent = question.flies;
        const at = { x: LEO_STANDS.x + (FOE_STANDS.x - LEO_STANDS.x) * flown, z: LEO_STANDS.z + (FOE_STANDS.z - LEO_STANDS.z) * flown };
        putOver(flies, frame, at, 1.1 - flown * 0.6 + Math.sin(flown * Math.PI) * 0.5);
      }
      const since = time - HIT_AT;
      pop.hidden = phase !== "strike" || since < 0 || since > POP_SECONDS;
      if (!pop.hidden && question) {
        pop.textContent = `−${damageOf(kind, question.attack)}`;
        putOver(pop, frame, FOE_STANDS, 1.1 + (calm ? 0 : since * 0.6));
      }
    },
  };
}
