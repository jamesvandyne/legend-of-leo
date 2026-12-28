// The games on the arcade's machines, each a page of its own over the 3D
// world. main.ts opens them and gives them the game's clock.

import { inline, type Bilingual } from "../text";
import { arcadeText } from "../text/world3d/arcade";
import { showGems } from "../view/gems";
import type { ScreenId } from "../world3d/rules";
import type { ClawEvent } from "./claw/rules";
import { createClaw } from "./claw/view";
import type { HockeyEvent } from "./hockey/rules";
import { createHockey } from "./hockey/view";
import type { PaddleEvent } from "./paddle/rules";
import { createPaddle } from "./paddle/view";
import type { ArcadeGame, ArcadeHost } from "./types";

export type ArcadeGameId = Extract<ScreenId, "paddle" | "claw" | "hockey">;

/** What just happened in each game, for its sounds. */
export interface ArcadeEvents {
  paddle(event: PaddleEvent): void;
  claw(event: ClawEvent): void;
  hockey(event: HockeyEvent): void;
}

export interface Arcade {
  open(game: ArcadeGameId, now: number): void;
  close(): void;
  frame(now: number): void;
}

const NAMES: Record<ArcadeGameId, Bilingual> = { paddle: arcadeText.paddle, claw: arcadeText.claw.name, hockey: arcadeText.hockey.name };

export function createArcade(heading: HTMLElement, purse: HTMLElement, page: HTMLElement, wallet: ArcadeHost, onEvent: ArcadeEvents): Arcade {
  const count = () => showGems(purse, wallet.gems());
  const host: ArcadeHost = {
    ...wallet,
    pay(price) {
      const paid = wallet.pay(price);
      count();
      return paid;
    },
  };
  const games: Record<ArcadeGameId, ArcadeGame> = {
    paddle: createPaddle(page, host, onEvent.paddle),
    claw: createClaw(page, host, onEvent.claw),
    hockey: createHockey(page, host, onEvent.hockey),
  };
  let playing: ArcadeGame | null = null;
  let last = 0;
  // A held key must not press the next button too.
  page.addEventListener("keydown", (e) => {
    if (e.repeat && (e.key === "Enter" || e.key === " ")) e.preventDefault();
  });
  window.addEventListener("resize", () => playing?.resize());
  return {
    open(game, now) {
      heading.innerHTML = inline(NAMES[game]);
      playing = games[game];
      last = now;
      count();
      playing.open();
    },
    close() {
      playing?.close();
      playing = null;
    },
    frame(now) {
      const seconds = (now - last) / 1000;
      last = now;
      if (seconds > 0) playing?.frame(seconds);
    },
  };
}
