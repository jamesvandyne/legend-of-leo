import type { GameEvent } from "../game";
import type { MapNews, Place } from "../world";
import type { Bilingual } from "../text";
import { placeName, strings, type RegionText } from "../text/strings";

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
        // A plain correct munch is cheered by its sound alone.
        if (e.streak >= ctx.swordStreak) message = [strings.swordGlowing];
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
        if (e.hpLeft > 0) message = [strings.bossHit(e.hpLeft), strings.newWave];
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

/** How a message feels, so it can be coloured: a good munch or a win, a
 *  mistake, the sword, or news such as a new wave. */
export type Tone = "good" | "bad" | "sword" | "news";

/** The tone of what messageFor() says for these events, or null when it
 *  says nothing. Game over is always bad. */
export function toneFor(events: readonly GameEvent[], swordStreak: number): Tone | null {
  let tone: Tone | null = null;
  for (const e of events) {
    switch (e.type) {
      case "munchGood":
        if (e.streak >= swordStreak) tone = "sword";
        break;
      case "roomClear":
      case "bossDefeated":
        tone = "good";
        break;
      case "munchBad":
      case "caught":
      case "gameOver":
        tone = "bad";
        break;
      case "swing":
        tone = "sword";
        break;
      case "bossHit":
        if (e.hpLeft > 0) tone = "sword";
        break;
      case "boardCleared":
        tone = "news";
        break;
    }
  }
  return tone;
}

/** What to tell the player about places a boss win opened: one message
 *  naming them all, or none. */
export function placesOpenedMessages(places: readonly Place[]): Bilingual[] {
  return places.length ? [strings.placesOpened(places.map((p) => placeName(p.id)))] : [];
}

/** What to tell the player about the map after clearing a room in a region. */
export function mapNewsMessage(news: MapNews, region: RegionText): Bilingual {
  const messages: Record<MapNews, Bilingual> = {
    newRoomOpen: strings.newRoomOpen,
    bossWaiting: region.bossWaiting,
    bossComingSoon: region.bossComingSoon,
    allRoomsCleared: region.roomsCleared,
  };
  return messages[news];
}
