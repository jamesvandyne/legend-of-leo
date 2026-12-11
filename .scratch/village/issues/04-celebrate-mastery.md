# 04: Celebrate a mastered kanji

**What to build:** When a kanji becomes mastered, the game says so and leads the child to the Kanji Book.

**End panel:** a room in which one or more kanji became mastered adds a line such as "New kanji mastered: 森 林" to its end panel (win or lose, Free play too) with a chime. Nothing shows during the room.

**Dojo pulse:** the dojo pulses on the village map, like a newly opened place on the world map, until the child enters the dojo.

**In the book:** each newly mastered kanji glows once when its tab is first shown, and its grade's tab shows a dot until that tab is opened.

**Saving:** the masteries not seen yet are saved with the progress (part of version 4 from ticket 02, or a small addition to it), so a reload keeps the pulse, dots and glows.

**Where to look:** the end panel in `src/view/endPanel.ts` and `showEnd` in `main.ts`. Sound cues go through `cuesFor` in `src/sound/cues.ts`, and the chime must not clash with the win fanfare. The world map's `new` pulse is in `overworldView.ts` and `styles.css`. Respect reduced motion, as the ending does.

**Blocked by:** 02, 03

**Status:** ready-for-agent

Design: `../spec.md`

- [ ] The end panel names the kanji mastered in that room, with a chime through `cuesFor`. Tests cover the cue.
- [ ] The dojo pulses until it's entered, and the pulse survives a reload.
- [ ] New masteries glow once in the book, and the tab dot clears when the tab is opened.
- [ ] New text is in `strings.ts` in English and Japanese.
- [ ] The project notes (CLAUDE.md) describe the celebration.
