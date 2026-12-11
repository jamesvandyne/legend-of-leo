# 04: Celebrate a mastered kanji

**What to build:** When a kanji becomes mastered, the game says so and leads the child to the Kanji Book.

**End panel:** a room in which one or more kanji became mastered adds a line such as "New kanji mastered: 森 林" to its end panel (win or lose, Free play too) with a chime. Nothing shows during the room.

**Dojo pulse:** the dojo pulses on the village map, like a newly opened place on the world map, until the child enters the dojo.

**In the book:** each newly mastered kanji glows once when its tab is first shown, and its grade's tab shows a dot until that tab is opened.

**Saving:** the masteries not seen yet are saved with the progress (part of version 4 from ticket 02, or a small addition to it), so a reload keeps the pulse, dots and glows.

**Where to look:** the end panel in `src/view/endPanel.ts` and `showEnd` in `main.ts`. Sound cues go through `cuesFor` in `src/sound/cues.ts`, and the chime must not clash with the win fanfare. The world map's `new` pulse is in `overworldView.ts` and `styles.css`. Respect reduced motion, as the ending does.

**Blocked by:** 02, 03

**Status:** done

Design: `../spec.md`

- [x] The end panel names the kanji mastered in that room, with a chime through `cuesFor`. Tests cover the cue.
- [x] The dojo pulses until it's entered, and the pulse survives a reload.
- [x] New masteries glow once in the book, and the tab dot clears when the tab is opened.
- [x] New text is in `strings.ts` in English and Japanese.
- [x] The project notes (CLAUDE.md) describe the celebration.

## Comments

**2026-12-12, Claude:** Built for the published book's stars. A room names the kanji it **found** for the first time, as that is the only star a room can give, and a Dojo round names the kanji it **mastered**. `newKanji` and `dojoNews` are saved as progress version 5, and version 4 saves keep their stars. `cuesFor` adds a `newInBook` cue at the end of a room, held back with `afterMs`, and the end panel plays it, so leaving the panel early drops it. A kanji further down the page glows when it scrolls into view; leaving before then loses the glow.
