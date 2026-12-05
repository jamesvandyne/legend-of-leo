# 06: The Last Place's art and music

**What to build:** Give The Last Place its own look on the overworld and in the fight, and the Ink King his own music.

## Questions to answer first

- What is The Last Place: a dark cave, an ink-stained library, a night sky?
- Should the music change with each phase, or stay as one theme?

**Blocked by:** 01

**Status:** done

Design: `../spec.md`

- [x] The questions above are answered and written into the spec.
- [x] The Last Place looks like an ink-stained library on the overworld and in the fight.
- [x] Each phase of the fight has its own music, switching at the phase change.

## Comments

**2026-12-05, user (via Claude):** The Last Place is an ink-stained library. The music should change with each phase.

**2026-12-05, Claude:** Built. Look: `body[data-area=final]` in `styles.css` gives a dark purple page, a bookshelf frame around the board and parchment squares with ink spots in three patterns. The parchment skips `.deep`, `.ice` and `.burn`, so the twists keep their look. On the overworld picture the old walled hill is now a columned library with an ink splash over its roof. Music: `inkForest`, `inkVolcano`, `inkSea` and `inkIce` in `music.ts` share one original E-minor theme (`INK_THEME`) over a different bass, tempo or sound. `phaseTrackFor(phaseId)` picks one, and `main.ts` switches tracks at each phase change and at the start of a continued run. Checked in the browser: the library on the map, the parchment and shelf look in the fight, and deep water still showing in the sea phase. The music was not listened to.
