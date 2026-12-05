// The characters' pictures, as SVG strings. Each region's boss looks different.

import forestBossSvg from "./sprites/boss.svg?raw";
import iceBossSvg from "./sprites/ice-boss.svg?raw";
import monsterSvg from "./sprites/monster.svg?raw";
import playerSvg from "./sprites/player.svg?raw";
import seaBossSvg from "./sprites/sea-boss.svg?raw";
import volcanoBossSvg from "./sprites/volcano-boss.svg?raw";

export const PLAYER = playerSvg.trim();
export const MONSTER = monsterSvg.trim();

const BOSSES: Readonly<Record<string, string>> = {
  forest: forestBossSvg.trim(),
  volcano: volcanoBossSvg.trim(),
  sea: seaBossSvg.trim(),
  ice: iceBossSvg.trim(),
};

/** The boss of a place (a region's place shares its id). Every region in
 *  the world must have one. */
export function bossSprite(placeId: string): string {
  const svg = BOSSES[placeId];
  if (!svg) throw new Error(`No boss sprite for place "${placeId}"`);
  return svg;
}
