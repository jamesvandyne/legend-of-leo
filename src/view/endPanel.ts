// The panel that opens over the room when it ends: a win or a loss, what it
// earned, and buttons to go on. It ignores keys and taps for a moment, and
// after that a key must be pressed afresh, so the Space press that ended
// the room can't press a button too, even if it is still held down.

import { clockText, inline, lines, stacked, toPlain, type Bilingual } from "../text";
import { strings } from "../text/strings";
import { MONSTER, PLAYER } from "./sprites";

/** How long the panel ignores input after it opens. */
export const PANEL_WAIT_MS = 1000;
/** When the first star fills in, and the time between stars. */
const STAR_START_MS = 250;
const STAR_GAP_MS = 300;

/** How a won map room or boss went. Free play has none. */
export interface Score {
  stars: number;
  /** How long the win took, in whole seconds. */
  seconds: number;
  newBest: boolean;
}

export interface PanelButton {
  label: Bilingual;
  onPress(): void;
}

export interface PanelContent {
  won: boolean;
  title: Bilingual;
  /** Lines under the title, such as what the win opened on the map. */
  lines: Bilingual[];
  /** The first button is the one to press: it gets focus once the panel is ready. */
  buttons: PanelButton[];
  score?: Score;
  /** Called as each star fills in (1, 2, 3), so it can be heard. */
  onStar?(star: number): void;
  /** Called when "New best!" shows, after the last star. */
  onNewBest?(): void;
}

export interface EndPanel {
  show(content: PanelContent): void;
  hide(): void;
  isOpen(): boolean;
}

/** The stars (all three outlines, filled in later), the time, and a new
 *  best, hidden until the stars are in. */
function scoreHtml({ stars, seconds, newBest }: Score): string {
  const label = strings.starsLabel(stars);
  const outlines = [0, 1, 2].map(() => `<span class="star">★</span>`).join("");
  return (
    `<p class="stars" role="img" aria-label="${toPlain(label.en)} / ${toPlain(label.ja)}">${outlines}</p>` +
    `<p class="time">⏱️ ${inline(strings.time)}: ${clockText(seconds)}` +
    (newBest ? ` <strong class="record">${inline(strings.newBest)}</strong>` : "") +
    `</p>`
  );
}

export function createEndPanel(el: HTMLElement): EndPanel {
  let timers: ReturnType<typeof setTimeout>[] = [];
  const later = (ms: number, f: () => void) => timers.push(setTimeout(f, ms));
  let ready = false;
  /** Whether Space or Enter went down since the panel became ready. Until
   *  then their presses (key repeats, or a key released) do nothing. */
  let armed = false;
  let buttons: HTMLButtonElement[] = [];

  const pressKey = (e: KeyboardEvent) => e.key === " " || e.key === "Enter";
  // Captured on the window, so a held key never reaches a focused button.
  window.addEventListener(
    "keydown",
    (e) => {
      if (el.hidden || !pressKey(e)) return;
      if (!ready || e.repeat) e.preventDefault();
      else armed = true;
    },
    true,
  );
  window.addEventListener(
    "keyup",
    (e) => {
      if (!el.hidden && pressKey(e) && !armed) e.preventDefault();
    },
    true,
  );

  // Arrow keys move between the buttons once one has focus.
  el.addEventListener("keydown", (e) => {
    const i = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    const by = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key];
    if (!by) return;
    e.preventDefault();
    buttons[(i + by + buttons.length) % buttons.length].focus();
  });

  function hide() {
    timers.forEach(clearTimeout);
    timers = [];
    ready = false;
    armed = false;
    buttons = [];
    el.hidden = true;
    el.replaceChildren();
  }

  return {
    show(content) {
      hide();
      const card = document.createElement("div");
      card.className = `card ${content.won ? "win" : "lose"}`;
      card.setAttribute("role", "dialog");
      card.setAttribute("aria-modal", "true");
      card.innerHTML =
        `<div class="hero" aria-hidden="true">${content.won ? PLAYER : MONSTER}</div>` +
        `<h2>${stacked(content.title)}</h2>` +
        (content.score ? scoreHtml(content.score) : "") +
        (content.lines.length ? `<p class="news">${lines(...content.lines)}</p>` : "");
      const row = document.createElement("div");
      row.className = "choices";
      buttons = content.buttons.map(({ label, onPress }) => {
        const b = document.createElement("button");
        b.className = "b";
        b.innerHTML = inline(label);
        b.onclick = () => {
          if (ready) onPress();
        };
        return b;
      });
      row.append(...buttons);
      card.append(row);
      el.append(card);
      el.hidden = false;
      el.classList.remove("ready");
      later(PANEL_WAIT_MS, () => {
        ready = true;
        el.classList.add("ready");
        buttons[0]?.focus();
      });
      const score = content.score;
      if (!score) return;
      // Fill the stars in one at a time, then show any new best.
      const stars = [...card.querySelectorAll(".star")];
      for (let i = 0; i < score.stars; i++) {
        later(STAR_START_MS + i * STAR_GAP_MS, () => {
          stars[i].classList.add("on");
          content.onStar?.(i + 1);
        });
      }
      if (score.newBest) {
        later(STAR_START_MS + score.stars * STAR_GAP_MS, () => {
          card.querySelector(".record")?.classList.add("on");
          content.onNewBest?.();
        });
      }
    },
    hide,
    isOpen: () => !el.hidden,
  };
}
