// The title page art: the hero facing the forest's monster and boss.

import bossSvg from "./sprites/boss.svg?raw";
import monsterSvg from "./sprites/monster.svg?raw";
import playerSvg from "./sprites/player.svg?raw";

export function drawTitleArt(container: HTMLElement): void {
  container.innerHTML = [playerSvg, monsterSvg, bossSvg]
    .map((svg, i) => `<span class="sprite s${i}">${svg}</span>`)
    .join("");
  container.setAttribute("aria-hidden", "true");
}
