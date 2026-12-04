import type { GameEvent } from "../game";
import type { MapNews, Place } from "../world";
import type { Bilingual } from "../text";
import { regionText, strings, type RegionText } from "../text/strings";

export interface MessageContext {
  swordStreak: number;
  explainWrong(cell: string): Bilingual;
  /** The region being played, or undefined in free play (which has no boss). */
  region?: RegionText;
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
        if (ctx.region) message = [ctx.region.bossDefeated];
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

/** What to tell the player about places a boss win opened: each opened
 *  region's own news. */
export function placesOpenedMessages(places: readonly Place[]): Bilingual[] {
  return places.flatMap((p) => {
    const news = p.kind === "region" ? regionText(p.region.id).opened : undefined;
    return news ? [news] : [];
  });
}

/** What to tell the player about the map after clearing a room in a region. */
export function mapNewsMessage(news: MapNews, region: RegionText): Bilingual {
  const messages: Record<MapNews, Bilingual> = {
    newRoomOpen: strings.newRoomOpen,
    bossWaiting: region.bossWaiting,
    bossComingSoon: region.bossComingSoon,
  };
  return messages[news];
}
