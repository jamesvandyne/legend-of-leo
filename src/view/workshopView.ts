// The Kanji Workshop: a shelf of the kanji that can be built, and a plan to
// build one: its reading, a frame of gaps, and wooden parts on a bench.

import { gapNames, type Build, type Layout } from "../content/parts";
import { inline, stacked, type Bilingual } from "../text";
import { strings } from "../text/strings";
import type { BuiltResult, BuiltResults } from "../world/progress";
import { plain } from "./marks";

/** A plan as the view draws it. */
export interface PlanShown {
  build: Build;
  /** Which plan it is, from 1, and how many there are. */
  n: number;
  total: number;
  bench: readonly string[];
  /** How many gaps are filled. */
  filled: number;
  /** The part glowing to help, if any. */
  glow: string | null;
}

export interface WorkshopActions {
  buildFive(): void;
  part(part: string): void;
}

export interface WorkshopView {
  /** Show the shelf, with focus on Build 5. */
  showShelf(builds: readonly Build[], results: BuiltResults): void;
  /** Put up a new plan, with focus on the first part. */
  showPlan(plan: PlanShown): void;
  /** A part dropped into the yellow gap. */
  fitted(plan: PlanShown): void;
  /** A part that doesn't fit: it shakes, and the bubble says so. */
  wrong(plan: PlanShown, part: string): void;
  /** The last gap was filled: the parts become the kanji. */
  built(plan: PlanShown): void;
}

/** Where each gap sits in the frame, in percent: left, top, width, height. */
const GAP_AT: Record<Layout, readonly (readonly [number, number, number, number])[]> = {
  side: [
    [0, 0, 44, 100],
    [47, 0, 53, 100],
  ],
  stack: [
    [0, 0, 100, 48],
    [0, 52, 100, 48],
  ],
  tri: [
    [22, 0, 56, 48],
    [0, 52, 48, 48],
    [52, 52, 48, 48],
  ],
  box: [
    [0, 0, 100, 100],
    [26, 26, 48, 48],
  ],
  // 門 over a part, as in 間: its inside is lower down.
  gate: [
    [0, 0, 100, 100],
    [28, 36, 44, 50],
  ],
};

const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** How wide and tall the frame is, in pixels: matches .frame in styles.css. */
const FRAME_PX = 150;

/** How a kanji is made: 木 ＋ 木 ＋ 木 ＝ 森. */
export const formula = (b: Build): string => `${b.parts.join(" ＋ ")} ＝ ${b.kanji}`;

const RESULT_TEXT: Record<BuiltResult | "new", Bilingual> = {
  new: strings.kanjiNew,
  built: strings.kanjiBuilt,
  golden: strings.kanjiGolden,
};

function button(html: string, cls: string, onPress: () => void): HTMLButtonElement {
  const b = document.createElement("button");
  b.className = cls;
  b.innerHTML = html;
  b.onclick = onPress;
  return b;
}

export function createWorkshopView(el: HTMLElement, actions: WorkshopActions): WorkshopView {
  const part = (cls: string) => el.querySelector<HTMLElement>(`.${cls}`)!;

  // Holding Enter down mustn't press a part of the next plan.
  el.addEventListener("keydown", (e) => {
    if (e.repeat && (e.key === "Enter" || e.key === " ")) e.preventDefault();
  });

  const say = (html: string, tone = "") => {
    part("say").className = `say ${tone}`;
    part("say").innerHTML = html;
  };

  const benchButtons = () => [...part("bench").children] as HTMLButtonElement[];

  /** Mark the yellow gap, say which it is, and light the glowing part. */
  function mark(plan: PlanShown) {
    const gaps = [...part("frame").children] as HTMLElement[];
    gaps.forEach((g, i) => g.classList.toggle("now", i === plan.filled));
    const names = gapNames(plan.build.layout);
    if (plan.filled < names.length)
      part("sr").textContent = `${plain(strings.gapOf(plan.filled + 1, names.length))} ${plain(names[plan.filled])}`;
    for (const b of benchButtons()) b.classList.toggle("glow", b.textContent === plan.glow);
  }

  return {
    showShelf(builds, results) {
      const built = builds.filter((b) => results[b.kanji]).length;
      const summary = document.createElement("p");
      summary.innerHTML = inline(strings.builtCount(built, builds.length));
      const start = button(stacked(strings.buildFive), "b go", actions.buildFive);
      const said = document.createElement("p");
      said.className = "say";
      said.setAttribute("aria-live", "polite");
      const shelf = document.createElement("div");
      shelf.className = "blocks";
      shelf.append(
        ...builds.map((b) => {
          const result = (results[b.kanji] as BuiltResult | undefined) ?? "new";
          const tile = button(result === "new" ? "" : escapeHtml(b.kanji), `block ${result}`, () =>
            result === "new"
              ? say(stacked(strings.kanjiNew))
              : say(`<b lang="ja" class="sum">${escapeHtml(formula(b))}</b> <span lang="ja">${escapeHtml(b.reading)}</span>: ${escapeHtml(b.en)}`),
          );
          tile.setAttribute("aria-label", result === "new" ? plain(RESULT_TEXT.new) : `${b.kanji}, ${b.reading}, ${b.en}. ${plain(RESULT_TEXT[result])}`);
          return tile;
        }),
      );
      el.replaceChildren(summary, start, said, shelf);
      say(stacked(strings.tapKanji));
      start.focus();
    },
    showPlan(plan) {
      const b = plan.build;
      const word = b.word && b.wordReading ? `<span class="word" lang="ja">${escapeHtml(`${b.word}（${b.wordReading}）`)}</span>` : "";
      el.innerHTML =
        `<p class="count">${inline(strings.planOf(plan.n, plan.total))}</p>` +
        `<div class="plan"><div class="reads"><b lang="ja">${escapeHtml(b.reading)}</b>${escapeHtml(b.en)}${word}</div>` +
        `<div class="frame" aria-hidden="true">${GAP_AT[b.layout]
          .map(([x, y, w, h]) => `<div class="gap" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"></div>`)
          .join("")}</div></div>` +
        `<p class="sr" aria-live="polite"></p><p class="say" aria-live="polite"></p><div class="bench" role="group"></div>`;
      part("bench").append(...plan.bench.map((p) => button(escapeHtml(p), "wood", () => actions.part(p))));
      part("bench").setAttribute("aria-label", plain(strings.whichPart));
      say(stacked(strings.whichPart));
      mark(plan);
      benchButtons()[0].focus();
    },
    fitted(plan) {
      const gap = part("frame").children[plan.filled - 1] as HTMLElement;
      // As big as the gap's shorter side allows.
      const [, , w, h] = GAP_AT[plan.build.layout][plan.filled - 1];
      gap.style.fontSize = `${Math.round((Math.min(w, h) / 100) * FRAME_PX * 0.8)}px`;
      gap.textContent = plan.build.parts[plan.filled - 1];
      gap.classList.add("done", "pop");
      say(stacked(strings.whichPart));
      mark(plan);
    },
    wrong(plan, tapped) {
      const b = benchButtons().find((x) => x.textContent === tapped)!;
      b.classList.remove("no");
      void b.offsetWidth; // restart the shake
      b.classList.add("no");
      const help = plan.glow ? `<br>${stacked(strings.glowHelp)}` : "";
      say(stacked(strings.notThere(tapped)) + help, "bad");
      mark(plan);
    },
    built(plan) {
      part("frame").innerHTML = `<div class="whole pop" lang="ja">${escapeHtml(plan.build.kanji)}</div>`;
      part("sr").textContent = "";
      say(`<b lang="ja" class="sum">${escapeHtml(formula(plan.build))}</b> ${stacked(strings.youBuiltIt)}`, "good");
      // Not `disabled`, so keyboard focus stays until the next plan.
      for (const b of benchButtons()) b.setAttribute("aria-disabled", "true");
      for (const b of benchButtons()) b.classList.remove("glow");
    },
  };
}
