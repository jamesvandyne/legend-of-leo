// Draws the overworld: a picture of the world with a button on each place.

import { inline, stacked } from "../text";
import { placeName, strings } from "../text/strings";
import { canEnterPlace, foundPieces, lanternCount, lanternPieces, placeStatus, regionStars, type Place } from "../world";
import type { RoomRecord } from "../world/progress";
import { markHtml, NOTE, plain } from "./marks";

/** Where each place's label sits on the picture, below its landmark, as
 *  percentages of the picture's width and height. */
const SPOTS: Record<string, { x: number; y: number }> = {
  forest: { x: 20, y: 64 },
  volcano: { x: 78, y: 41 },
  sea: { x: 78, y: 76 },
  ice: { x: 22, y: 41 },
  final: { x: 50, y: 61 },
};

// The landscape, drawn on a 100 × 75 grid: ice mountains (top left), the
// volcano (top right), the forest (bottom left), the sea (bottom right) and
// a walled hill in the middle for the final area, joined by sand paths.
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
<path d="M42 40V32H44V33.5H46V32H48V33.5H50V32H52V33.5H54V32H56V33.5H58V32V40Z" fill="#8b8f99"/>
<path d="M48.3 40V36Q50 34 51.7 36V40Z" fill="#3b3e46"/>
</svg>`;

/** The lantern: a handle, a cap, a glass pane for each piece (lit once
 *  found) and a base. `found` names the places whose piece is found, for
 *  screen readers; `fresh` marks the panes lit just now. */
function lanternSvg(pieces: readonly boolean[], fresh: readonly boolean[], found: string): string {
  const step = 26 / pieces.length;
  const panes = pieces
    .map((lit, i) => `<rect class="pane${lit ? " lit" : ""}${fresh[i] ? " new" : ""}" x="${7 + i * step}" y="17" width="${step - 1}" height="22" rx="1"/>`)
    .join("");
  const label = found ? `role="img" aria-label="${found}"` : `aria-hidden="true"`;
  return `<svg viewBox="0 0 40 52" ${label}>
<path d="M13 9Q20 0 27 9" stroke="#c99a3b" stroke-width="2.2" fill="none"/>
<path d="M9 15L13 9H27L31 15Z" fill="#8a5a2b"/>
<rect x="5" y="15" width="30" height="26" rx="2" fill="#5b3a24"/>
${panes}
<path d="M7 41H33L30 47H10Z" fill="#8a5a2b"/>
</svg>`;
}

export interface OverworldView {
  /** Draw the places, each region with its stars, and put keyboard focus on
   *  the first one that can be entered. With `before`, what was cleared until
   *  just now, places that have opened and lantern panes that have lit since
   *  then are celebrated. */
  render(
    places: readonly Place[],
    cleared: readonly string[],
    records: Readonly<Record<string, RoomRecord>>,
    before?: readonly string[],
  ): void;
}

export function createOverworldView(
  { picture, lantern }: { picture: HTMLElement; lantern: HTMLElement },
  onPick: (place: Place) => void,
): OverworldView {
  return {
    render(places, cleared, records, before = cleared) {
      picture.innerHTML = PICTURE;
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
        const total = playable && place.kind === "region" ? regionStars(place.region, records) : null;
        const starNote = total ? strings.regionStars(total.earned, total.total) : null;
        const note = playable ? "" : `<small>${inline(...NOTE[status])}</small>`;
        const starsLine = total ? `<small class="stars" aria-hidden="true">★ ${total.earned}/${total.total}</small>` : "";
        b.innerHTML = `${stacked(name)}${note}${starsLine}${markHtml(status)}`;
        b.setAttribute("aria-label", plain(name, ...NOTE[status], ...(starNote ? [starNote] : [])));
        if (playable) b.onclick = () => onPick(place);
        picture.append(b);
        if (playable) first ??= b;
      }
      first?.focus();
      const { found, total } = lanternCount(places, cleared);
      const foundNames = plain(...foundPieces(places, cleared).map((p) => placeName(p.id)));
      const lit = lanternPieces(places, cleared);
      const litBefore = lanternPieces(places, before);
      const svg = lanternSvg(lit, lit.map((on, i) => on && !litBefore[i]), foundNames);
      lantern.innerHTML = `${svg}<span>${inline(strings.lanternLabel(found, total))}</span>`;
    },
  };
}
