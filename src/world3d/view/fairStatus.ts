// The score and the time left in the Toy Shop's games, and how a round went,
// at the top of the picture. HTML, like the rest of the words.

import { stacked, toHtml, type Bilingual } from "../../text";
import { strings } from "../../text/strings";
import { strings3d } from "../../text/world3d";
import type { World3dState } from "../rules";
import { cansDown, PILED_CANS } from "../rules/cans";
import type { Fair, FairResult } from "../rules/fair";
import type { Frame } from "./types";

const { fair: words } = strings3d;

/** What a number is, and the number: a score, or cans out of six. */
export type Count = readonly [Bilingual, string];

export function countsFor({ round }: Fair, best: number): Count[] {
  if (round.game === "cans")
    return [
      [words.balls, String(round.balls)],
      [words.down, `${cansDown(round)} / ${PILED_CANS.length}`],
    ];
  return [
    [words.score, String(round.score)],
    [words.time, String(Math.ceil(round.left))],
    [words.best, String(Math.max(best, round.score))],
  ];
}

/** What is said about a round. `best` is the best score before it. */
export function wordsFor(result: FairResult, best: number): Bilingual[] {
  const says: Bilingual[] = [];
  if (result.game === "whack") {
    says.push(words.points(result.score));
    if (result.score > best) says.push(strings.newBest);
  } else says.push(result.down === PILED_CANS.length ? words.allDown : words.someDown(result.down));
  if (result.tickets) says.push(words.won(result.tickets));
  return says;
}

export function createFairStatus(stage: HTMLElement): { draw(frame: Frame): void } {
  const panel = document.createElement("div");
  panel.className = "fair3d";
  panel.hidden = true;
  stage.append(panel);
  let shown = "";
  /** The best score when the round began, since it is saved as it ends. */
  let best = 0;

  const html = (fair: NonNullable<World3dState["fair"]>) =>
    fair.over
      ? wordsFor(fair.over.result, best)
          .map((says) => `<p>${stacked(says)}</p>`)
          .join("")
      : `<b>${stacked(words[fair.round.game])}</b>${countsFor(fair, best)
          .map(([label, count]) => `<span><i>${count}</i>${toHtml(label.en)}<br>${toHtml(label.ja)}</span>`)
          .join("")}`;

  return {
    draw({ state: { fair }, events, progress }) {
      if (events.some((e) => e.type === "fairStarted")) best = progress.fun3d.whackBest;
      const now = fair ? html(fair) : "";
      if (now === shown) return;
      shown = now;
      // The result is read out, but not every change of the time.
      panel.setAttribute("aria-live", fair?.over ? "polite" : "off");
      panel.innerHTML = now;
      panel.classList.toggle("over", Boolean(fair?.over));
      panel.hidden = !fair;
      // Messages make room for it.
      stage.classList.toggle("playing", fair !== null);
    },
  };
}
