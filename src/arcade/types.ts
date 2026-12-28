import type { Fun3d } from "../world/progress";

/** One of the arcade's games, on the page. */
export interface ArcadeGame {
  open(): void;
  close(): void;
  /** Play and draw some seconds of the game's clock. */
  frame(seconds: number): void;
  /** The window changed size. */
  resize(): void;
}

/** What a game needs from the rest. */
export interface ArcadeHost {
  /** What is saved now, and a way to change it. */
  fun(): Fun3d;
  keep(fun: Fun3d): void;
  /** The gems Leo has. */
  gems(): number;
  /** Pay for a go. False, and nothing is paid, if he hasn't enough. */
  pay(price: number): boolean;
  /** For players who asked for less motion: nothing flashes. */
  calm(): boolean;
}
