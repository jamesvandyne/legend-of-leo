// Draws the overworld: a picture of the world with a button on each place.

import { inline, stacked } from "../text";
import { placeName, strings } from "../text/strings";
import { canEnterPlace, foundPieces, lanternCount, lanternPieces, placeStars, placeStatus, type Place } from "../world";
import type { RoomRecord } from "../world/progress";
import { lanternSvg } from "./lantern";
import { markHtml, NOTE, plain } from "./marks";

/** Where each place's label sits on the picture, below its landmark, as
 *  percentages of the picture's width and height. */
const SPOTS: Record<string, { x: number; y: number }> = {
  forest: { x: 20, y: 64 },
  volcano: { x: 78, y: 41 },
  sea: { x: 78, y: 76 },
  ice: { x: 22, y: 41 },
  final: { x: 50, y: 61 },
  village: { x: 46, y: 91.5 },
};

// The landscape, drawn on a 100 × 75 grid: ice mountains (top left), the
// volcano (top right), the forest (bottom left), the sea (bottom right) and
// an ink-stained library on a hill in the middle for the final area, joined
// by sand paths, with the village's school and cottage at the bottom.
const PICTURE = `<svg class="land" viewBox="0 0 100 75" aria-hidden="true">
<rect width="100" height="75" fill="#6fae4f"/>
<path d="M54 75Q58 50 76 48T100 44V75Z" fill="#3f8fd2"/>
<path d="M64 66q3-1.5 6 0M82 58q3-1.5 6 0M86 70q3-1.5 6 0" stroke="#bfe3ff" stroke-width=".8" fill="none"/>
<path d="M93 61a2.6 2.6 0 1 1-2.6-2.6a1.7 1.7 0 1 1-1.7 1.7a.8.8 0 1 1 .8.8" stroke="#bfe3ff" stroke-width=".7" fill="none"/>
<path d="M22 56L50 40L78 54M22 26L50 40L78 26" stroke="#e8c879" stroke-width="2.4" fill="none" stroke-dasharray="3 1.2"/>
<path d="M6 26L15 8L21 17L27 5L38 26Z" fill="#d6ecf7"/>
<path d="M15 8L12.5 12.5H17.5ZM27 5L24 10.5H30Z" fill="#fff"/>
<path d="M3 13v3M1.5 14.5h3M36 9v3M34.5 10.5h3M42 19v3M40.5 20.5h3" stroke="#fff" stroke-width=".6"/>
<path d="M64 26L73 7H83L92 26Z" fill="#7a4a35"/>
<path d="M73 7Q78 12 83 7L81 11Q78 13 75 11Z" fill="#ff7a2f"/>
<path d="M76 6Q75 3 77.5 4Q78 2 80 3.5" stroke="#9a9a9a" stroke-width=".8" fill="none"/>
<path d="M75.5 11Q74 16 71.5 24M79.5 11.5Q81 17 84.5 23M77.5 12Q77.8 18 77 25" stroke="#ff7a2f" stroke-width="1.1" fill="none" stroke-linecap="round"/>
<g fill="#4a2c22"><path d="M62 26L64.5 23L67 26Z"/><path d="M89 26L91.5 22.5L94 26Z"/></g>
<g fill="#2f6b3a"><path d="M4 69L8 57L12 69Z"/><path d="M12 73L16.5 59L21 73Z"/><path d="M26 71L30 60L34 71Z"/><path d="M33 75L36.5 64L40 75Z"/><path d="M2 75L5 66L8 75Z"/></g>
<g fill="#5b3a24"><rect x="7.4" y="69" width="1.2" height="2"/><rect x="15.9" y="73" width="1.2" height="2"/><rect x="29.4" y="71" width="1.2" height="2"/></g>
<ellipse cx="50" cy="41" rx="12" ry="5" fill="#5d9142"/>
<path d="M41.5 32.5L50 27.5L58.5 32.5Z" fill="#6b5a8a"/>
<rect x="42" y="32.5" width="16" height="1.3" fill="#d8d0b8"/>
<path d="M43 33.8h1.6v6.2H43ZM46.2 33.8h1.6v6.2h-1.6ZM52.2 33.8h1.6v6.2h-1.6ZM55.4 33.8h1.6v6.2h-1.6Z" fill="#e8e0c8"/>
<path d="M48.3 40V36.2Q50 34.6 51.7 36.2V40Z" fill="#2a2238"/>
<rect x="41.5" y="40" width="17" height="1.2" fill="#d8d0b8"/>
<path d="M49 28.6Q51.5 27.4 53.6 29.6Q55.5 31 54.4 33.6Q54 35.6 54.6 37.2Q53.4 37.4 53.2 35.2Q52.4 33.4 50.6 33.6Q48.6 34 47.6 32Q47 30 49 28.6Z" fill="#14121f"/>
<circle cx="56.6" cy="30.2" r=".6" fill="#14121f"/><circle cx="46.2" cy="29.8" r=".45" fill="#14121f"/>
<path d="M36 48Q42 52 46 64" stroke="#e8c879" stroke-width="2.4" fill="none" stroke-dasharray="3 1.2"/>
<g fill="#f5ecd2"><rect x="38.6" y="59.6" width="5.6" height="4.6"/><rect x="48.4" y="60.2" width="5" height="4"/></g>
<path d="M39 59.6V64.2M43.8 59.6V64.2M39 62H40.4M42.4 62H43.8M48.8 60.2V64.2M53 60.2V64.2M48.8 62.2H50M51.8 62.2H53" stroke="#4a2f1c" stroke-width=".5"/>
<rect x="40.5" y="54.2" width="1.8" height="2.4" fill="#f5ecd2"/><path d="M39.9 54.4L41.4 52.4L42.9 54.4Z" fill="#8a4a2e"/>
<path d="M37 60.4Q38.6 58.8 39.2 56.2Q41.4 55.6 43.6 56.2Q44.2 58.8 45.8 60.4Q41.4 59.4 37 60.4ZM47 61Q48.4 59.4 49 57.2Q50.9 56.6 52.8 57.2Q53.4 59.4 54.8 61Q50.9 60 47 61Z" fill="#c9a24e"/>
<path d="M40.6 61.4h1.6v2.8h-1.6ZM50.2 61.6h1.4v2.6h-1.4Z" fill="#6b3f22"/>
</svg>`;

export interface OverworldView {
  /** Draw the places, each region with its stars, and put keyboard focus on
   *  the place with the id `focus`, or else the first one that can be
   *  entered. With `before`, what was cleared until
   *  just now, places that have opened and lantern panes that have lit since
   *  then are celebrated. */
  render(
    places: readonly Place[],
    cleared: readonly string[],
    records: Readonly<Record<string, RoomRecord>>,
    before?: readonly string[],
    focus?: string,
  ): void;
}

export function createOverworldView(
  { picture, lantern }: { picture: HTMLElement; lantern: HTMLElement },
  onPick: (place: Place) => void,
): OverworldView {
  return {
    render(places, cleared, records, before = cleared, focus) {
      picture.innerHTML = PICTURE;
      let target: HTMLButtonElement | undefined;
      let first: HTMLButtonElement | undefined;
      for (const place of places) {
        const status = placeStatus(place, cleared);
        const name = placeName(place.id);
        const spot = SPOTS[place.id];
        if (!spot) throw new Error(`No spot on the overworld picture for place "${place.id}"`);
        const playable = canEnterPlace(place, cleared);
        const b = document.createElement("button");
        const opened = playable && !canEnterPlace(place, before);
        b.className = `place ${status}${opened ? " new" : ""}`;
        b.style.left = `${spot.x}%`;
        b.style.top = `${spot.y}%`;
        // Not `disabled`, so every place can still be reached and read with Tab.
        b.setAttribute("aria-disabled", String(!playable));
        const total = playable ? placeStars(place, records) : null;
        const starNote = total ? strings.regionStars(total.earned, total.total) : null;
        const note = playable ? "" : `<small>${inline(...NOTE[status])}</small>`;
        const starsLine = total ? `<small class="stars" aria-hidden="true">★ ${total.earned}/${total.total}</small>` : "";
        b.innerHTML = `${stacked(name)}${note}${starsLine}${markHtml(status)}`;
        b.setAttribute("aria-label", plain(name, ...NOTE[status], ...(starNote ? [starNote] : [])));
        if (playable) b.onclick = () => onPick(place);
        picture.append(b);
        if (playable) first ??= b;
        if (place.id === focus) target = b;
      }
      (target ?? first)?.focus();
      const { found, total } = lanternCount(places, cleared);
      const foundNames = plain(...foundPieces(places, cleared).map((p) => placeName(p.id)));
      const lit = lanternPieces(places, cleared);
      const litBefore = lanternPieces(places, before);
      const svg = lanternSvg(lit.map((on, i) => ({ lit: on, fresh: on && !litBefore[i] })), foundNames);
      lantern.innerHTML = `${svg}<span>${inline(strings.lanternLabel(found, total))}</span>`;
    },
  };
}
