// Leo's hearts, the monsters left and his gems along the top of the picture,
// a boss's health under them, and the panel for when he is out of hearts.

import { inline, stacked, toHtml, toPlain } from "../../text";
import { strings } from "../../text/strings";
import { strings3d } from "../../text/world3d";
import { bossName } from "../messages";
import { bossOf, type Input } from "../rules";
import { LOST_SECONDS } from "../rules/again";
import { FOES } from "../rules/foes/kinds";
import { MAX_HALVES } from "../rules/hearts";
import type { Frame } from "./types";

const HEART = "M7 11.5 1.2 5.6A3.3 3.3 0 0 1 7 2a3.3 3.3 0 0 1 5.8 3.6z";
const GEM =
  '<svg viewBox="0 0 10 12"><path d="M5 .6 9.4 4 5 11.4.6 4z" fill="#25b85a" stroke="#000"/><path d="M5 1.8 3 4h4z" fill="#a5f5b9"/></svg>';

/** One heart: empty, half or full (0, 1 or 2). */
const heart = (halves: number) => {
  // The left half of the shape, cut by the edge of a smaller picture.
  const red = `<svg width="${halves * 7}" height="12" viewBox="0 0 ${halves * 7} 12"><path d="${HEART}" fill="#f0483c"/></svg>`;
  return `<svg viewBox="0 0 14 13"><path d="${HEART}" fill="#4a1c1c"/>${halves > 0 ? red : ""}<path d="${HEART}" fill="none" stroke="#000"/></svg>`;
};

/** `press` plays the game's own buttons, as if the player had. */
export function createStatus(stage: HTMLElement, press: (input: Partial<Input>) => void): { draw(frame: Frame): void } {
  const add = (parent: HTMLElement, tag: string, className: string) => {
    const el = document.createElement(tag);
    el.className = className;
    parent.append(el);
    return el;
  };
  const bar = add(stage, "div", "status3d");
  const hearts = add(bar, "span", "hearts3d");
  hearts.setAttribute("role", "img");
  const foes = add(bar, "span", "foes3d");
  const gems = add(bar, "span", "gems3d");
  gems.setAttribute("role", "img");

  const boss = add(stage, "div", "boss3d");
  boss.setAttribute("role", "progressbar");
  boss.hidden = true;
  const bossLabel = add(boss, "b", "");
  const health = add(add(boss, "div", ""), "i", "");

  const panel = add(stage, "div", "lost3d");
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", toPlain(strings.ohNo.en));
  panel.hidden = true;
  add(panel, "b", "").innerHTML = stacked(strings.ohNo);
  add(panel, "p", "").innerHTML = stacked(strings3d.stillBeaten);
  const again = add(panel, "button", "b") as HTMLButtonElement;
  again.type = "button";
  again.innerHTML = inline(strings.tryAgain);
  again.onclick = () => press({ swing: true });

  let shown = "";
  let fighting = "";
  return {
    draw({ state }) {
      const { leo, here, place, lost, lostFor } = state;
      const now = [leo.halves, here.foes.length, state.gems, place.id].join();
      if (now !== shown) {
        shown = now;
        hearts.innerHTML = Array.from({ length: MAX_HALVES / 2 }, (_, i) => heart(Math.max(0, Math.min(2, leo.halves - i * 2)))).join("");
        hearts.setAttribute("aria-label", `${leo.halves / 2} of ${MAX_HALVES / 2} hearts`);
        const left = strings3d.foesLeft(here.foes.length);
        foes.innerHTML = place.foes ? `${toHtml(left.en)}<br>${toHtml(left.ja)}` : "";
        gems.innerHTML = `${GEM}${state.gems}`;
        gems.setAttribute("aria-label", `${state.gems} gems`);
      }
      const foe = bossOf(state);
      const fight = foe ? `${foe.kind} ${foe.hits}` : "";
      if (fight !== fighting) {
        fighting = fight;
        boss.hidden = !foe;
        // Messages make room for the bar.
        stage.classList.toggle("bossing", foe !== null);
        if (foe) {
          const name = bossName(foe.kind);
          bossLabel.innerHTML = inline(name);
          boss.setAttribute("aria-label", toPlain(name.en));
          const left = Math.round((foe.hits / FOES[foe.kind].hits) * 100);
          boss.setAttribute("aria-valuenow", String(left));
          health.style.width = `${left}%`;
        }
      }
      if (panel.hidden === lost) {
        panel.hidden = !lost;
        if (lost) again.focus();
        else if (document.activeElement === again) again.blur();
      }
      panel.classList.toggle("ready", lostFor >= LOST_SECONDS);
    },
  };
}
