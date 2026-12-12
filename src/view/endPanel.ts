// The panel that opens over the room when it ends: a win or a loss, what it
// earned, and buttons to go on. It ignores keys and taps for a moment, and
// after that a key must be pressed afresh, so the Space press that ended
// the room can't press a button too, even if it is still held down.

import type { Answer, AnswerGroup } from "../app/answers";
import { clockText, inline, lines, stacked, type Bilingual } from "../text";
import { strings } from "../text/strings";
import { bookStarsHtml } from "./bookStars";
import { plain } from "./marks";
import { BLOT, bossSprite, MONSTER } from "./sprites";

/** How long the panel ignores input after it opens. */
export const PANEL_WAIT_MS = 1000;
/** How long the Ink King's ending plays before the score and buttons. */
export const ENDING_MS = 3400;
/** When the first star fills in, and the time between stars. */
const STAR_START_MS = 250;
const STAR_GAP_MS = 300;
/** How long the "New best!" sound in synth.ts lasts. */
const NEW_BEST_MS = 700;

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
  /** Kanji that gained stars in a Dojo round, with the stars each has now. */
  cards?: { kanji: string; stars: number }[];
  /** What was munched under each question, and after a loss what was left:
   *  shown as a table to go over the answers. Groups with nothing are left out. */
  answers?: AnswerGroup[];
  /** Called as each star fills in (1, 2, 3), so it can be heard. */
  onStar?(star: number): void;
  /** Called when "New best!" shows, after the last star. */
  onNewBest?(): void;
  /** A sound to play once `afterMs` has passed since the panel opened and the
   *  stars and any new best are in. Leaving the panel first drops it. */
  chime?: { afterMs: number; play(): void };
  /** Play the Ink King's ending in place of Leo cheering, before the score
   *  and buttons. `skippable` adds a Skip button. */
  ending?: { skippable: boolean };
}

export interface EndPanel {
  show(content: PanelContent): void;
  hide(): void;
  isOpen(): boolean;
}

/** The stars (all three outlines, filled in later), the time, and a new
 *  best, hidden until the stars are in. */
function scoreHtml({ stars, seconds, newBest }: Score): string {
  const outlines = [0, 1, 2].map(() => `<span class="star">★</span>`).join("");
  return (
    `<p class="stars" role="img" aria-label="${plain(strings.starsLabel(stars))}">${outlines}</p>` +
    `<p class="time">⏱️ ${inline(strings.time)}: ${clockText(seconds)}` +
    (newBest ? ` <strong class="record">${inline(strings.newBest)}</strong>` : "") +
    `</p>`
  );
}

/** A small card for each kanji that gained stars. */
function cardsHtml(cards: NonNullable<PanelContent["cards"]>): string {
  if (!cards.length) return "";
  const card = (c: (typeof cards)[number]) => `<span class="kcard"><b>${escapeHtml(c.kanji)}</b>${bookStarsHtml(c.stars)}</span>`;
  return `<div class="kcards">${cards.map(card).join("")}</div>`;
}

/** The ending: the ink washes off the Ink King and leaves a tiny, shy blot,
 *  and Leo comes over with an open book to teach it to read. */
function endingHtml(leo: string): string {
  const book =
    `<svg viewBox="0 0 12 8"><path d="M6 1.4Q3.4 0 .6 .8V7.2Q3.4 6.4 6 7.8Q8.6 6.4 11.4 7.2V.8Q8.6 0 6 1.4Z" fill="#fdf6dc" stroke="#8a5a2b" stroke-width=".5"/>` +
    `<path d="M6 1.4V7.8M2 2.4h2.6M2 3.6h2.6M2 4.8h2M7.4 2.4H10M7.4 3.6H10M7.4 4.8h2" stroke="#8a86b0" stroke-width=".4"/></svg>`;
  return (
    `<div class="ending" role="img" aria-label="${plain(strings.inkEnding)}">` +
    `<div class="ink">${bossSprite("final")}</div><div class="wash"></div>` +
    `<div class="blot">${BLOT}</div><div class="leo">${leo}</div><div class="book">${book}</div></div>`
  );
}

const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** One row: a mark (○ right, × wrong, ・ not munched), the answer and what it really is. */
function answerRow(a: Answer, munched: boolean): string {
  const [kind, mark, label] = !munched
    ? ["left", "・", strings.notMunched]
    : a.right
      ? ["right", "○", strings.right]
      : ["wrong", "×", strings.wrong];
  const note = escapeHtml(a.note) + (munched ? "" : ` <small>${inline(strings.notMunched)}</small>`);
  return `<tr class="${kind}"><td class="mark" aria-label="${plain(label)}">${mark}</td><td class="cell">${escapeHtml(a.cell)}</td><td>${note}</td></tr>`;
}

/** The answers table: a heading, then each question with its answers. */
function answersHtml(groups: readonly AnswerGroup[]): string {
  const shown = groups.filter((g) => g.munched.length > 0 || g.left.length > 0);
  if (shown.length === 0) return "";
  const tables = shown
    .map(
      (g) =>
        `<table><caption>${inline(g.rule)}</caption>` +
        g.munched.map((a) => answerRow(a, true)).join("") +
        g.left.map((a) => answerRow(a, false)).join("") +
        `</table>`,
    )
    .join("");
  return `<section class="answers"><h3>${inline(strings.yourAnswers)}</h3>${tables}</section>`;
}

/** `drawLeo` gives Leo as an SVG string, in the gear he uses. */
export function createEndPanel(el: HTMLElement, drawLeo: () => string): EndPanel {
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
      const opened = Date.now();
      const card = document.createElement("div");
      card.className = `card ${content.won ? "win" : "lose"}`;
      card.setAttribute("role", "dialog");
      card.setAttribute("aria-modal", "true");
      const ending = content.ending;
      card.innerHTML =
        (ending ? endingHtml(drawLeo()) : `<div class="hero" aria-hidden="true">${content.won ? drawLeo() : MONSTER}</div>`) +
        `<h2>${stacked(content.title)}</h2>` +
        (content.score ? scoreHtml(content.score) : "") +
        cardsHtml(content.cards ?? []) +
        (content.lines.length ? `<p class="news">${lines(...content.lines)}</p>` : "") +
        answersHtml(content.answers ?? []);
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
      // While the ending plays, the buttons wait and only Skip (if allowed) works.
      let sceneDone = !ending;
      const skip = ending?.skippable ? document.createElement("button") : null;
      if (skip) {
        skip.className = "b skip";
        skip.innerHTML = inline(strings.skip);
        skip.onclick = () => {
          if (ready) finishScene();
        };
        card.querySelector(".ending")!.after(skip);
      }
      for (const b of buttons) {
        const press = b.onclick!;
        b.onclick = (e) => {
          if (sceneDone) press.call(b, e);
        };
      }
      card.classList.toggle("scene", !sceneDone);
      el.append(card);
      el.hidden = false;
      el.classList.remove("ready");
      later(PANEL_WAIT_MS, () => {
        ready = true;
        el.classList.add("ready");
        (sceneDone ? buttons[0] : skip)?.focus();
      });

      /** End the ending (or start at once without one): show the ending's
       *  last picture, then the score, and hand focus to the buttons. */
      function finishScene() {
        if (sceneDone) return;
        sceneDone = true;
        card.classList.remove("scene");
        card.querySelector(".ending")?.classList.add("done");
        skip?.remove();
        if (ready) buttons[0]?.focus();
        showScore();
      }

      function showScore() {
        fillStars();
        const { score, chime } = content;
        if (!chime) return;
        const scoreMs = score ? STAR_START_MS + score.stars * STAR_GAP_MS + (score.newBest ? NEW_BEST_MS : 0) : 0;
        later(Math.max(scoreMs, chime.afterMs - (Date.now() - opened)), () => chime.play());
      }

      function fillStars() {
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
      }

      if (!ending) return showScore();
      const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      later(still ? 0 : ENDING_MS, finishScene);
    },
    hide,
    isOpen: () => !el.hidden,
  };
}
