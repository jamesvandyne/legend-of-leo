// The Word Bakery: a shelf of loaves, one for each word of a grade, and an
// order to bake: the horse asks for a word, and Leo puts two kanji buns in
// the oven.

import { wordReading, type Word } from "../content/words";
import { inline, stacked, type Bilingual } from "../text";
import { strings } from "../text/strings";
import type { WordResult, WordResults } from "../world/progress";
import { plain } from "./marks";

/** An order as the view draws it. */
export interface OrderShown {
  word: Word;
  /** Which order it is, from 1, and how many there are. */
  n: number;
  total: number;
  tray: readonly string[];
  placed: readonly (string | null)[];
  /** Whether the first bun was placed for him and stays. */
  helped: boolean;
}

export interface BakeryActions {
  /** Show the shelf of another grade. */
  shelf(grade: number): void;
  bakeFive(grade: number): void;
  bun(kanji: string): void;
  /** Tap an oven place, to give its bun back. */
  slot(place: number): void;
}

export interface BakeryView {
  /** Show a grade's shelf, with a tab for each grade in `grades`, and focus on Bake 5. */
  showShelf(grades: readonly number[], grade: number, words: readonly Word[], results: WordResults, sealed: boolean): void;
  /** Put up a new order, with focus on the first bun. */
  showOrder(order: OrderShown): void;
  /** Show where the buns are now, and say `message` if given. */
  update(order: OrderShown, message?: Bilingual): void;
  /** The word came out of the oven as a loaf. */
  baked(order: OrderShown): void;
  /** The buns were not the word: the oven shakes, and the bubble says why. */
  missed(order: OrderShown, message: Bilingual): void;
}

const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** A word with its reading over each kanji. */
export const wordRuby = (w: Word): string =>
  [...w.word].map((k, i) => `<ruby>${escapeHtml(k)}<rt>${escapeHtml(w.reading[i])}</rt></ruby>`).join("");

/** The horse who orders, looking right towards the oven. */
const HORSE = `<svg viewBox="0 0 90 90" aria-hidden="true"><path d="M30 86Q24 56 34 36L44 26Q60 18 72 30Q84 44 82 58Q80 66 70 66Q62 66 58 58L52 50Q48 70 52 86Z" fill="#a8693a"/><path d="M34 36Q28 22 38 12L44 24Q38 30 34 36Z" fill="#a8693a" stroke="#6b3f1e" stroke-width="2"/><path d="M38 12Q30 30 28 50Q26 68 30 86L24 86Q18 60 24 40Q28 22 38 12Z" fill="#4a2a12"/><path d="M44 22Q38 14 46 8Q52 14 48 24Z" fill="#4a2a12"/><ellipse cx="74" cy="58" rx="9" ry="7.5" fill="#d9a77a"/><circle cx="77" cy="56" r="1.6" fill="#4a2a12"/><circle cx="58" cy="36" r="3.4" fill="#fff"/><circle cx="59" cy="36.6" r="2.2" fill="#222"/><path d="M68 64Q73 67 78 64" stroke="#4a2a12" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>`;

/** The brick oven, with a fire glowing at the back of its mouth. */
const OVEN = `<svg viewBox="0 0 250 160" preserveAspectRatio="none" aria-hidden="true"><defs><radialGradient id="fire" cx="50%" cy="108%" r="80%"><stop offset="0" stop-color="#ffb347"/><stop offset=".3" stop-color="#d9541e"/><stop offset=".85" stop-color="#3a1408"/></radialGradient></defs><path d="M0 160V125Q0 0 125 0Q250 0 250 125V160Z" fill="#c9b59a"/><g stroke="#8f7a60" stroke-width="2.5" fill="none">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
  .map((i) => `<path d="M125 128L${125 - 125 * Math.cos((i * Math.PI) / 12)} ${128 - 125 * Math.sin((i * Math.PI) / 12)}"/>`)
  .join("")}</g><path d="M22 160V125Q22 22 125 22Q228 22 228 125V160Z" fill="url(#fire)"/></svg>`;

const RESULT_TEXT: Record<WordResult | "new", Bilingual> = {
  new: strings.loafNew,
  baked: strings.loafBaked,
  golden: strings.loafGolden,
};

function button(html: string, cls: string, onPress: () => void): HTMLButtonElement {
  const b = document.createElement("button");
  b.className = cls;
  b.innerHTML = html;
  b.onclick = onPress;
  return b;
}

export function createBakeryView(el: HTMLElement, actions: BakeryActions): BakeryView {
  const part = (cls: string) => el.querySelector<HTMLElement>(`.${cls}`)!;

  // Holding Enter down mustn't press a bun of the next order.
  el.addEventListener("keydown", (e) => {
    if (e.repeat && (e.key === "Enter" || e.key === " ")) e.preventDefault();
  });

  const say = (message: Bilingual, tone = "") => {
    part("say").className = `say ${tone}`;
    part("say").innerHTML = stacked(message);
  };

  /** Draw the oven's places and mark the buns in use, without moving focus. */
  function fill(order: OrderShown) {
    const slots = [...part("mouth").children] as HTMLButtonElement[];
    order.placed.forEach((bun, i) => {
      const b = slots[i];
      const fixed = i === 0 && order.helped;
      b.className = `slot${bun ? " bun" : ""}${fixed ? " fixed" : ""}`;
      b.textContent = bun ?? "";
      const name = i === 0 ? strings.firstBun : strings.secondBun;
      b.setAttribute("aria-label", bun ? `${plain(name)}: ${bun}` : plain(name));
      b.setAttribute("aria-disabled", String(!bun || fixed));
    });
    for (const b of [...part("tray").children] as HTMLButtonElement[])
      b.setAttribute("aria-disabled", String(order.placed.includes(b.textContent)));
  }

  /** Say what a loaf on the shelf is: its word, reading and meaning. */
  function showLoaf(w: Word) {
    part("say").className = "say";
    part("say").innerHTML = `<b lang="ja" class="word">${wordRuby(w)}</b> ${escapeHtml(w.en)}`;
  }

  function nudge(target: HTMLElement, cls: string) {
    target.classList.remove(cls);
    void target.offsetWidth; // restart the animation
    target.classList.add(cls);
  }

  return {
    showShelf(grades, grade, words, results, sealed) {
      const tabs = document.createElement("div");
      tabs.className = "tabs";
      tabs.append(
        ...grades.map((g) => {
          const tab = button(String(g), "b", () => g !== grade && actions.shelf(g));
          tab.setAttribute("aria-pressed", String(g === grade));
          tab.setAttribute("aria-label", plain(strings.grade(g)));
          return tab;
        }),
      );
      const baked = words.filter((w) => results[w.word]).length;
      const summary = document.createElement("div");
      summary.innerHTML =
        `<p>${inline(strings.bakedCount(baked, words.length))}</p>` +
        (sealed ? `<p class="seal">🏅 ${inline(strings.bakerySeal(grade))}</p>` : "");
      const bake = button(stacked(strings.bakeFive), "b bake", () => actions.bakeFive(grade));
      const shelf = document.createElement("div");
      shelf.className = "loaves";
      shelf.append(
        ...words.map((w) => {
          const result = (results[w.word] as WordResult | undefined) ?? "new";
          const loaf = result === "new" ? "" : `<b lang="ja">${wordRuby(w)}</b>`;
          const b = button(loaf, `loaf ${result}`, () => (result === "new" ? say(strings.loafNew) : showLoaf(w)));
          b.setAttribute("aria-label", result === "new" ? plain(RESULT_TEXT.new) : `${w.word} ${wordReading(w)}, ${w.en}. ${plain(RESULT_TEXT[result])}`);
          return b;
        }),
      );
      const said = document.createElement("p");
      said.className = "say";
      said.setAttribute("aria-live", "polite");
      // A single grade needs no tabs.
      el.replaceChildren(...(grades.length > 1 ? [tabs] : []), summary, bake, said, shelf);
      say(strings.tapLoaf);
      bake.focus();
    },
    showOrder(order) {
      el.innerHTML =
        `<p class="count">${inline(strings.orderOf(order.n, order.total))}</p>` +
        `<div class="order"><div class="who">${HORSE}</div><div class="wants" aria-live="polite"><b lang="ja">${escapeHtml(wordReading(order.word))}</b>${stacked(strings.order(wordReading(order.word), order.word.en))}</div></div>` +
        `<div class="oven">${OVEN}<div class="mouth"><button class="slot"></button><button class="slot"></button></div></div>` +
        `<p class="say" aria-live="polite"></p><div class="tray" role="group"></div>`;
      [...part("mouth").children].forEach((b, i) => ((b as HTMLButtonElement).onclick = () => actions.slot(i)));
      part("tray").append(...order.tray.map((k) => button(k, "bun", () => actions.bun(k))));
      part("tray").setAttribute("aria-label", plain(strings.pickBuns));
      fill(order);
      say(order.helped ? strings.firstBunHelp : strings.pickBuns);
      (part("tray").firstElementChild as HTMLElement).focus();
    },
    update(order, message) {
      fill(order);
      if (message) say(message);
    },
    baked(order) {
      part("mouth").innerHTML = `<div class="bun loaf pop" lang="ja">${wordRuby(order.word)}</div>`;
      part("say").className = "say good";
      part("say").innerHTML = `<b lang="ja" class="word">${wordRuby(order.word)}</b> ${stacked(strings.freshLoaf)}`;
      // Not `disabled`, so keyboard focus stays until the next order.
      for (const b of [...part("tray").children]) b.setAttribute("aria-disabled", "true");
    },
    missed(order, message) {
      nudge(part("oven"), "no");
      fill(order);
      say(message, "bad");
    },
  };
}
