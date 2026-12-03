import type { GameEvent } from "../game";
import type { Bilingual } from "../text";
import { strings } from "../text/strings";

export interface MessageContext {
  swordStreak: number;
  explainWrong(cell: string): Bilingual;
}

/** What to tell the player after one game step, or null to keep the
 *  current message. Game over is added to whatever caused it. */
export function messageFor(events: readonly GameEvent[], ctx: MessageContext): Bilingual[] | null {
  let message: Bilingual[] | null = null;
  for (const e of events) {
    switch (e.type) {
      case "munchGood":
        message = [e.streak < ctx.swordStreak ? strings.yum : strings.swordGlowing];
        break;
      case "roomClear":
        message = [strings.roomClear];
        break;
      case "munchBad":
        message = [ctx.explainWrong(e.cell)];
        break;
      case "caught":
        message = [strings.caught];
        break;
      case "swing":
        message = [strings.swing];
        break;
      case "bossHit":
        if (e.hpLeft > 0) message = [strings.bossHit(e.hpLeft)];
        break;
      case "bossDefeated":
        message = [strings.bossDefeated];
        break;
      case "boardCleared":
        message = [strings.newWave];
        break;
      case "gameOver":
        message = [...(message ?? []), strings.gameOver];
        break;
    }
  }
  return message;
}
