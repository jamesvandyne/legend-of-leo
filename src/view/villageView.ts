// Draws the village: a picture with a button for each building.

import { stacked } from "../text";
import { strings } from "../text/strings";
import { canEnterBuilding, type Building, type BuildingKind } from "../world/village";
import { DOT, markHtml, plain } from "./marks";
import { PLAYER } from "./sprites";

// The village, drawn on a 100 × 75 grid like the overworld: hills behind,
// and sand paths from the torii gate at the bottom to the buildings.
const LAND = `<rect width="100" height="75" fill="#6fae4f"/>
<rect width="100" height="17" fill="#a9dcf2"/>
<path d="M0 17Q14 5 30 14Q46 3 62 13Q80 4 100 15V22H0Z" fill="#4d8a45"/>
<path d="M50 75V40M17 48Q30 60 50 58Q70 60 83 48" stroke="#e8c879" stroke-width="6" fill="none" stroke-linecap="round"/>
<g fill="#2f6b3a"><path d="M2 73L6.5 60L11 73Z"/><path d="M11 75L15 65L19 75Z"/><path d="M89 73L93.5 60L98 73Z"/><path d="M81 75L85 65L89 75Z"/></g>
<g fill="#f7b7cf"><circle cx="33" cy="66" r="1"/><circle cx="36" cy="69" r="1"/><circle cx="30" cy="70" r="1"/><circle cx="66" cy="67" r="1"/><circle cx="70" cy="70" r="1"/><circle cx="63" cy="71" r="1"/></g>`;

const TORII = `<g fill="#d0432f"><rect x="40.5" y="59" width="2.4" height="14"/><rect x="57.1" y="59" width="2.4" height="14"/><rect x="39" y="61.6" width="22" height="1.7"/><path d="M36 55.6Q50 58.4 64 55.6L63 59Q50 60.6 37 59Z"/></g>
<path d="M36 55.6Q50 58.4 64 55.6L63.7 56.7Q50 59.3 36.3 56.7Z" fill="#2a2238"/>
<g fill="#2a2238"><rect x="40" y="71.6" width="3.4" height="1.6"/><rect x="56.6" y="71.6" width="3.4" height="1.6"/></g>`;

const SHUT = `<rect x="-7.5" y="-9" width="15" height="9" fill="#b9a98a"/>
<path d="M-10 -9L-6 -15.5H6L10 -9Z" fill="#77706a"/>
<rect x="-2.6" y="-6.4" width="5.2" height="6.4" fill="#6b5844"/>
<path d="M-3.4 -5.6L3.4 -1.2M3.4 -5.6L-3.4 -1.2" stroke="#8f7a5e" stroke-width="1.1"/>`;

/** Each kind of building, drawn around the middle of its base. */
const BUILDINGS: Record<BuildingKind, string> = {
  dojo: `<rect x="-15.5" y="-1.6" width="31" height="1.8" fill="#8f8a80"/>
<rect x="-13.5" y="-12" width="27" height="10.6" fill="#f5ecd2"/>
<g fill="#6b3f22"><rect x="-14" y="-12" width="1.6" height="10.6"/><rect x="-6.2" y="-12" width="1.2" height="10.6"/><rect x="5" y="-12" width="1.2" height="10.6"/><rect x="12.4" y="-12" width="1.6" height="10.6"/><rect x="-14" y="-12.4" width="28" height="1.4"/></g>
<rect x="-4.6" y="-9.6" width="9.2" height="8.2" fill="#fffaf0"/>
<path d="M0 -9.6V-1.4M-4.6 -6.9H4.6M-4.6 -4.2H4.6M-2.3 -9.6V-1.4M2.3 -9.6V-1.4" stroke="#8a5a2b" stroke-width=".4"/>
<path d="M-19 -11.6Q-13 -14 -10.5 -19H10.5Q13 -14 19 -11.6Z" fill="#3b4a6b"/>
<path d="M-10 -18.6Q-6 -20.6 -5 -24.6H5Q6 -20.6 10 -18.6Z" fill="#4a5c85"/>
<rect x="-6.4" y="-25.6" width="12.8" height="1.4" rx=".6" fill="#2a2238"/>
<path d="M0 -15.3Q-2.2 -16.6 -4.4 -15.8V-12.4Q-2.2 -13.2 0 -12Q2.2 -13.2 4.4 -12.4V-15.8Q2.2 -16.6 0 -15.3ZM0 -15.3V-12" fill="#fdf6dc" stroke="#8a5a2b" stroke-width=".4"/>`,
  comingSoon: SHUT,
};

/** How far the buildings stand above the middle of their labels, on the grid. */
const ABOVE_LABEL = 4.4;

const picture = (buildings: readonly Building[]) =>
  `<svg class="land" viewBox="0 0 100 75" aria-hidden="true">${LAND}${buildings
    .map(({ kind, spot }) => `<g transform="translate(${spot.x} ${spot.y * 0.75 - ABOVE_LABEL})">${BUILDINGS[kind]}</g>`)
    .join("")}${TORII}</svg><div class="visitor" aria-hidden="true">${PLAYER}</div>`;

export interface VillageView {
  /** Draw the buildings, and put keyboard focus on the first that can be entered.
   *  With `dojoNews`, the dojo pulses: its book has new kanji to show. */
  render(buildings: readonly Building[], dojoNews: boolean): void;
}

export function createVillageView(el: HTMLElement, onPick: (building: Building) => void): VillageView {
  return {
    render(buildings, dojoNews) {
      el.innerHTML = picture(buildings);
      let first: HTMLButtonElement | undefined;
      for (const building of buildings) {
        const open = canEnterBuilding(building);
        const status = open ? "open" : "comingSoon";
        const label = building.kind === "dojo" ? strings.dojo : strings.buildingSoon;
        const news = building.kind === "dojo" && dojoNews;
        const b = document.createElement("button");
        b.className = `place ${status}${news ? " new" : ""}`;
        b.style.left = `${building.spot.x}%`;
        b.style.top = `${building.spot.y}%`;
        // Not `disabled`, so every building can still be reached and read with Tab.
        b.setAttribute("aria-disabled", String(!open));
        b.innerHTML = `${stacked(label)}${markHtml(status)}${news ? DOT : ""}`;
        b.setAttribute("aria-label", plain(label, ...(news ? [strings.bookNews] : [])));
        if (open) b.onclick = () => onPick(building);
        el.append(b);
        if (open) first ??= b;
      }
      first?.focus();
    },
  };
}
