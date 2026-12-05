// Which sound effects one game step should make. Pure, like messageFor():
// the synth turns these names into actual sound.

import type { GameEvent } from "../game";

export type CueName =
  | "step"
  | "yum"
  | "swordReady"
  | "wrong"
  | "hurt"
  | "swing"
  | "bossHit"
  /** A pane of the Ink King fight's lantern lit up. */
  | "paneLit"
  | "wave"
  | "clear"
  | "victory"
  | "gameOver"
  | "start"
  | "select"
  /** A star filling in on the win panel; `level` is which star, from 1. */
  | "star"
  | "newBest";

export interface Cue {
  readonly name: CueName;
  /** For "yum": the streak so far, so each munch in a row sounds a little
   *  higher. For "star": which star, so each one chimes higher. */
  readonly level?: number;
}

export interface CueContext {
  swordStreak: number;
  /** The player moved to another square in this step. */
  moved: boolean;
  /** The boss's hits left at which a lantern pane lights, in the Ink King's
   *  fight; none elsewhere. */
  paneLitAt?: readonly number[];
}

export function cuesFor(events: readonly GameEvent[], ctx: CueContext): Cue[] {
  const cues: Cue[] = [];
  // A move that ends in a hit or a swing is heard as that, not as a footstep.
  const contact = events.some((e) => e.type === "caught" || e.type === "swing");
  if (ctx.moved && !contact) cues.push({ name: "step" });
  for (const e of events) {
    switch (e.type) {
      case "munchGood":
        cues.push(e.streak >= ctx.swordStreak ? { name: "swordReady" } : { name: "yum", level: e.streak });
        break;
      case "munchBad":
        cues.push({ name: "wrong" });
        break;
      case "caught":
        cues.push({ name: "hurt" });
        break;
      case "swing":
        cues.push({ name: "swing" });
        break;
      case "bossHit":
        if (e.hpLeft > 0) cues.push({ name: "bossHit" });
        // Before the victory fanfare when the last hit lights the last pane.
        if (ctx.paneLitAt?.includes(e.hpLeft)) cues.push({ name: "paneLit" });
        break;
      case "boardCleared":
        cues.push({ name: "wave" });
        break;
      case "roomClear":
        cues.push({ name: "clear" });
        break;
      case "bossDefeated":
        cues.push({ name: "victory" });
        break;
      case "gameOver":
        cues.push({ name: "gameOver" });
        break;
    }
  }
  return cues;
}
