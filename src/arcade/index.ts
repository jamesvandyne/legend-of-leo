// The games on the arcade's machines, each a page of its own over the 3D
// world. main.ts opens them and gives them the game's clock.

import { inline, type Bilingual } from "../text";
import { arcadeText } from "../text/world3d/arcade";
import type { ScreenId } from "../world3d/rules";
import type { PaddleEvent } from "./paddle/rules";
import { createPaddle } from "./paddle/view";
import type { ArcadeGame, ArcadeHost } from "./types";

export type ArcadeGameId = Extract<ScreenId, "paddle">;

/** What just happened in each game, for its sounds. */
export interface ArcadeEvents {
  paddle(event: PaddleEvent): void;
}

export interface Arcade {
  open(game: ArcadeGameId, now: number): void;
  close(): void;
  frame(now: number): void;
}

const NAMES: Record<ArcadeGameId, Bilingual> = { paddle: arcadeText.paddle };

export function createArcade(heading: HTMLElement, page: HTMLElement, host: ArcadeHost, onEvent: ArcadeEvents): Arcade {
  const games: Record<ArcadeGameId, ArcadeGame> = {
    paddle: createPaddle(page, host, onEvent.paddle),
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
