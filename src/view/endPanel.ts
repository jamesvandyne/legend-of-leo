// The panel that opens over the room when it ends: a win or a loss, what it
// earned, and buttons to go on. It ignores keys and taps for a moment, so
// the Space press that ended the room can't press a button too.

import { inline, lines, stacked, type Bilingual } from "../text";
import { MONSTER, PLAYER } from "./sprites";

/** How long the panel ignores input after it opens. */
export const PANEL_WAIT_MS = 1000;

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
}

export interface EndPanel {
  show(content: PanelContent): void;
  hide(): void;
  isOpen(): boolean;
}

export function createEndPanel(el: HTMLElement): EndPanel {
  let readyTimer: ReturnType<typeof setTimeout> | undefined;
  let ready = false;
  let buttons: HTMLButtonElement[] = [];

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
    clearTimeout(readyTimer);
    ready = false;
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
      readyTimer = setTimeout(() => {
        ready = true;
        el.classList.add("ready");
        buttons[0]?.focus();
      }, PANEL_WAIT_MS);
    },
    hide,
    isOpen: () => !el.hidden,
  };
}
