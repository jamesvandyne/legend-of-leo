// The characters' pictures, as SVG strings. Each region's boss looks
// different, and the final area has the Ink King.

import blotSvg from "./sprites/blot.svg?raw";
import finalBossSvg from "./sprites/final-boss.svg?raw";
import forestBossSvg from "./sprites/boss.svg?raw";
import iceBossSvg from "./sprites/ice-boss.svg?raw";
import monsterSvg from "./sprites/monster.svg?raw";
import playerSvg from "./sprites/player.svg?raw";
import seaBossSvg from "./sprites/sea-boss.svg?raw";
import volcanoBossSvg from "./sprites/volcano-boss.svg?raw";

export const PLAYER = playerSvg.trim();
export const MONSTER = monsterSvg.trim();
/** The tiny, shy blot left when the Ink King's ink washes away. */
export const BLOT = blotSvg.trim();

const BOSSES: Readonly<Record<string, string>> = {
  forest: forestBossSvg.trim(),
  volcano: volcanoBossSvg.trim(),
  sea: seaBossSvg.trim(),
  ice: iceBossSvg.trim(),
  final: finalBossSvg.trim(),
};

/** The boss of a place: a region's (a region's place shares its id), or the
 *  Ink King for the final area. Every region in the world must have one. */
export function bossSprite(placeId: string): string {
  const svg = BOSSES[placeId];
  if (!svg) throw new Error(`No boss sprite for place "${placeId}"`);
  return svg;
}
