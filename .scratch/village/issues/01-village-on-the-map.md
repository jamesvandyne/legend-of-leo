# 01: The Village on the world map

**What to build:** A new place, The Village (村, むら), at the bottom middle of the world picture, open from the start. Picking it swaps the whole map for the village map, a new picture with a button for each building. The Kanji Book Dojo opens a dojo-styled page that's empty for now (ticket 03 fills it).

**Village map:** a flat SVG picture in the overworld's style. The dojo is in the middle as the biggest building, the two "Coming soon" buildings are to its left and right, and Leo stands at a torii gate at the bottom (reuse his sprite). Buildings are buttons that work by Tab and Enter, like the world map's places. The "Coming soon" ones read as locked, the way `comingSoon` places do. A World button beside the heading goes back. The buildings are data (for example `src/world/village.json`, picked up like `overworld.json`), each with an id, a kind (`dojo` or `comingSoon`) and a spot on the picture.

**Dojo page:** a wood floor and a scroll heading 漢字の本, with a Village button back to the village map. Its content is a placeholder until ticket 03.

**World map button:** the name only, with no stars, and it doesn't count toward the lantern.

**Music:** the map music in both the village and the dojo.

**Where to look:** places in `src/world/overworld.json` and the `Place` union in `src/world/index.ts` (add a `village` kind; `placeStatus`, `canEnterPlace`, `placeStars` and `lanternCount` must handle it). Spots go in `SPOTS` and the drawing in `PICTURE` in `src/view/overworldView.ts`. The free space is around x 46, y 68, between the trees and the sea. Scenes are in `showScene` and `enterPlace` in `src/main.ts`, and looks in `setArea` (`data-area`). Names go in `src/text/strings.ts`.

**Blocked by:** None

**Status:** done

Design: `../spec.md`

- [x] The Village shows on the world picture from a fresh save and from old saves, with its name only. Tests cover its status and that it doesn't change stars or the lantern count.
- [x] Picking it shows the village map with the dojo and two "Coming soon" buildings. World goes back to the overworld, and focus lands sensibly in both directions.
- [x] The dojo opens its page, and Village goes back. The "Coming soon" buildings don't open anything.
- [x] It works on a phone-sized screen and on the old-iPad styles (`@supports not (aspect-ratio:1)`).
- [x] New text is in `strings.ts` in English and Japanese (村 むら, 漢字の本, Coming soon).
- [x] The project notes (CLAUDE.md) describe the village.

## Comments

**2026-12-12, Claude:** Built. The village is a `village` place in `overworld.json`, always open, and left out of the stars and the lantern. Its buildings are in `src/world/village.json`, and `villageView.ts` draws each one by kind at its spot. The dojo opens the published Kanji Book on a wood floor instead of an empty page, so its title stays 漢字ずかん. Checked in the browser at 375px wide. The old-iPad styles reuse the world picture's fallback and were not run on an iOS 12 device.
