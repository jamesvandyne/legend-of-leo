// The Kanji Book: every kanji of a grade with its stars, and a card for one.

import { availableGrades, bookKanji, kanjiByGrade, taughtReadings, toHiragana } from "../content/kanji";
import { inline, type Bilingual } from "../text";
import { strings } from "../text/strings";
import { kanjiStars, MAX_STARS, type KanjiBook } from "../world/kanjiBook";
import { bookStarsHtml } from "./bookStars";
import { DOT, plain } from "./marks";

export interface BookView {
  /** Show a grade's kanji, or one kanji's card. */
  render(book: KanjiBook, grade: number, kanji?: string): void;
}

export interface BookActions {
  /** A grade's page is about to be shown. Returns every kanji that is new in
   *  the book; those of this grade then count as seen. */
  openPage(grade: number): readonly string[];
  practiceTen(grade: number): void;
  practiceOne(grade: number, kanji: string): void;
  /** Leave the school, for wherever Leo came from, which is what the
   *  button for it says. */
  leave(): void;
  leaveLabel(): Bilingual;
}

function button(label: Bilingual | string, onPress: () => void, cls = "b"): HTMLButtonElement {
  const b = document.createElement("button");
  b.className = cls;
  b.innerHTML = typeof label === "string" ? label : inline(label);
  b.onclick = onPress;
  return b;
}

function box(cls: string, html = "", ...children: HTMLElement[]): HTMLElement {
  const el = document.createElement("div");
  el.className = cls;
  el.innerHTML = html;
  el.append(...children);
  return el;
}

/** A kanji's taught on or kun readings, lit ones highlighted. */
function readingsHtml(kanji: string, readings: readonly string[], lit: readonly string[]): string {
  const taught = new Set(taughtReadings(kanji));
  const shown = readings.map((r) => toHiragana(r).replace("-", "")).filter((r) => taught.has(r));
  return shown.map((r) => `<span${lit.includes(r) ? ' class="on"' : ""}>${r}</span>`).join("");
}

/** Glow each of these tiles once, as it comes into view: a grade's page is
 *  longer than the screen. */
function glow(tiles: HTMLElement[]) {
  if (!window.IntersectionObserver) return tiles.forEach((t) => t.classList.add("new"));
  const seen = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add("new");
      seen.unobserve(e.target);
    }
    // Not while still under the buttons at the bottom of the screen.
  }, { rootMargin: "0px 0px -15% 0px" });
  tiles.forEach((t) => seen.observe(t));
}

export function createBookView(el: HTMLElement, actions: BookActions): BookView {
  function render(book: KanjiBook, grade: number, kanji?: string) {
    if (kanji) return card(book, grade, kanji);
    const all = bookKanji(grade);
    const fresh = actions.openPage(grade);
    const stars = all.map((k) => kanjiStars(book, k, taughtReadings(k)));
    const earned = stars.reduce((a, b) => a + b, 0);
    const total = all.length * MAX_STARS;

    const tabs = box(
      "tabs",
      "",
      ...availableGrades.map((g) => {
        const news = g !== grade && bookKanji(g).some((k) => fresh.includes(k));
        const tab = button(`${g}${news ? DOT : ""}`, () => {
          if (g !== grade) render(book, g);
        });
        tab.setAttribute("aria-pressed", String(g === grade));
        tab.setAttribute("aria-label", plain(strings.grade(g), ...(news ? [strings.bookNews] : [])));
        return tab;
      }),
    );
    const summary = box(
      "",
      `<p>${inline(strings.bookStars(earned, total))}<br>${inline(strings.mastered(stars.filter((s) => s === MAX_STARS).length, all.length))}</p>` +
        `<div class="bar"><i style="width:${(100 * earned) / total}%"></i></div>` +
        (earned === total ? `<p class="seal">🏅 ${inline(strings.gradeSeal(grade))}</p>` : ""),
    );
    const tiles = box(
      "tiles",
      "",
      ...all.map((k, i) => {
        const state = stars[i] === MAX_STARS ? " done" : stars[i] ? " found" : "";
        return button(`<b>${k}</b>${bookStarsHtml(stars[i])}`, () => card(book, grade, k), `tile${state}`);
      }),
    );
    const foot = box(
      "bookfoot",
      "",
      button(strings.practiceTen, () => actions.practiceTen(grade)),
      button(actions.leaveLabel(), actions.leave),
    );
    el.replaceChildren(tabs, summary, tiles, foot);
    glow(([...tiles.children] as HTMLElement[]).filter((_, i) => fresh.includes(all[i])));
  }

  function card(book: KanjiBook, grade: number, kanji: string) {
    const entry = kanjiByGrade[grade][kanji];
    const stars = kanjiStars(book, kanji, taughtReadings(kanji));
    const lit = book[kanji]?.lit ?? [];
    const face = box(
      "kanji-card",
      `<div class="big">${kanji}</div>${bookStarsHtml(stars)}` +
        `<div class="readings">${readingsHtml(kanji, entry.on, lit)}</div>` +
        `<div class="readings">${readingsHtml(kanji, entry.kun, lit)}</div>`,
    );
    const steps = [strings.foundIt, strings.knowIt, strings.masterIt]
      .map((s, i) => `<li${i < stars ? ' class="on"' : ""}>${inline(s)}</li>`)
      .join("");
    el.replaceChildren(
      face,
      box("", `<ul class="steps">${steps}</ul>`),
      button(strings.practiceOne(kanji), () => actions.practiceOne(grade, kanji)),
      button(strings.backToBook, () => render(book, grade)),
    );
    window.scrollTo(0, 0);
  }

  return { render };
}
