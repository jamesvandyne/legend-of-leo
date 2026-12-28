// The page before a game of Paddle Ball or air hockey: who plays, and how
// good the computer is.

import { inline, stacked, type Bilingual } from "../text";
import { strings } from "../text/strings";
import { arcadeText } from "../text/world3d/arcade";
import { button, shortOfGems } from "./buttons";
import { LEVELS, type MatchOptions } from "./match";

export interface MatchMenu {
  readonly goal: Bilingual;
  /** How to play, for each number of players. */
  readonly how: Readonly<Record<1 | 2, Bilingual>>;
  readonly wins: number;
  readonly options: MatchOptions;
  readonly price: number;
  /** Whether Leo has enough gems. */
  readonly canPay: boolean;
  start(options: MatchOptions): void;
}

export function showMatchMenu(page: HTMLElement, { goal, how, wins, options, price, canPay, start }: MatchMenu): void {
  let chosen = options;
  const menu = document.createElement("div");
  menu.className = "arcade-menu";
  const intro = document.createElement("p");
  intro.className = "goal";
  intro.innerHTML = stacked(goal);
  const explained = document.createElement("p");
  explained.className = "how";

  const choices = <T>(name: Bilingual, items: readonly (readonly [T, Bilingual])[], isOn: (item: T) => boolean, choose: (item: T) => void) => {
    const row = document.createElement("div");
    row.setAttribute("role", "group");
    row.setAttribute("aria-label", inline(name).replace(/<rt>.*?<\/rt>|<[^>]+>/g, ""));
    const buttons = items.map(([item, label]) => {
      const b = button(label, "wide", () => {
        choose(item);
        show();
      });
      return { b, item };
    });
    row.append(...buttons.map(({ b }) => b));
    return { row, show: () => buttons.forEach(({ b, item }) => b.setAttribute("aria-pressed", String(isOn(item)))) };
  };
  const players = choices(
    arcadeText.players,
    [
      [1, arcadeText.onePlayer],
      [2, arcadeText.twoPlayers],
    ] as const,
    (n) => chosen.players === n,
    (n) => (chosen = { ...chosen, players: n }),
  );
  const levels = choices(
    arcadeText.level,
    LEVELS.map((level) => [level, arcadeText.levels[level]] as const),
    (level) => chosen.level === level,
    (level) => (chosen = { ...chosen, level }),
  );
  const go = button(arcadeText.priced(strings.start, price), "go wide", () => canPay && start(chosen));
  if (!canPay) go.setAttribute("aria-disabled", "true");

  const show = () => {
    players.show();
    levels.show();
    // Kept in its place, so nothing jumps.
    levels.row.style.visibility = chosen.players === 1 ? "" : "hidden";
    explained.innerHTML = stacked(how[chosen.players]);
  };
  show();
  menu.append(intro, players.row, levels.row, go, ...(canPay ? [] : [shortOfGems(price)]), explained);
  if (wins) {
    const won = document.createElement("p");
    won.className = "wins";
    won.innerHTML = `🏆 ${inline(arcadeText.wins(wins))}`;
    menu.append(won);
  }
  page.replaceChildren(menu);
  go.focus();
}
