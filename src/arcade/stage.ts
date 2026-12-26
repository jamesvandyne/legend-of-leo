// A game's page: its picture, and beside or under it what it says and its
// buttons. The picture is as big as fits the window without scrolling, and
// sharp on any screen.

import { stacked, type Bilingual } from "../text";
import { plain } from "../view/marks";

export type Tone = "" | "good" | "bad";

export interface StageOptions {
  readonly name: Bilingual;
  /** The picture's size in the game's own measure. */
  readonly width: number;
  readonly height: number;
  /** The widest it is drawn, in CSS pixels. */
  readonly widest: number;
}

export interface GameStage {
  readonly canvas: HTMLCanvasElement;
  /** Under what is said, for buttons. */
  readonly controls: HTMLElement;
  say(message: Bilingual | null, tone?: Tone): void;
  /** Draw in the game's own measure. */
  draw(paint: (g: CanvasRenderingContext2D) => void): void;
  /** Fit the window again. */
  resize(): void;
}

/** The smallest a picture gets, however small the window. */
const SMALLEST = 180;

/** Put a game's page in `page`, in place of what was there. */
export function createStage(page: HTMLElement, { name, width, height, widest }: StageOptions): GameStage {
  page.innerHTML = `<div class="arcade-stage${height > width * 0.8 ? " tall" : ""}"><div class="arcade-screen"><canvas tabindex="0" role="img"></canvas></div><div class="arcade-side"><p class="say" aria-live="polite"></p><div class="arcade-controls"></div></div></div>`;
  const find = <E extends HTMLElement>(selector: string) => page.querySelector<E>(selector)!;
  const stage = find(".arcade-stage");
  const frame = find(".arcade-screen");
  const side = find(".arcade-side");
  const said = find(".say");
  const canvas = find<HTMLCanvasElement>("canvas");
  canvas.setAttribute("aria-label", plain(name));
  const g = canvas.getContext("2d")!;

  return {
    canvas,
    controls: find(".arcade-controls"),
    say(message, tone = "") {
      said.className = `say ${tone}`;
      said.innerHTML = message ? stacked(message) : "";
    },
    draw(paint) {
      const scale = canvas.width / width;
      g.setTransform(scale, 0, 0, scale, 0, 0);
      paint(g);
    },
    resize() {
      canvas.style.width = canvas.style.height = "0";
      // The words go beside the picture where the window is wide (styles.css).
      const beside = getComputedStyle(stage).flexDirection === "row";
      const edge = frame.offsetWidth;
      const roomAcross = stage.clientWidth - edge - (beside ? side.offsetWidth : 0);
      const roomDown = window.innerHeight - (frame.getBoundingClientRect().top + window.pageYOffset) - edge - (beside ? 0 : side.offsetHeight) - 14;
      const across = Math.floor(Math.min(widest, roomAcross, Math.max(SMALLEST, (roomDown * width) / height)));
      const dots = Math.min(3, window.devicePixelRatio || 1);
      canvas.style.width = `${across}px`;
      canvas.style.height = `${(across * height) / width}px`;
      canvas.width = Math.round(across * dots);
      canvas.height = Math.round((across * dots * height) / width);
    },
  };
}
