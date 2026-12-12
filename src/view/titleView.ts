// The title page art: the hero facing the forest's monster and boss.

import bossSvg from "./sprites/boss.svg?raw";
import monsterSvg from "./sprites/monster.svg?raw";

/** `leo` is Leo as an SVG string, in the gear he uses. */
export function drawTitleArt(container: HTMLElement, leo: string): void {
  container.innerHTML = [leo, monsterSvg, bossSvg]
    .map((svg, i) => `<span class="sprite s${i}">${svg}</span>`)
    .join("");
  container.setAttribute("aria-hidden", "true");
}
