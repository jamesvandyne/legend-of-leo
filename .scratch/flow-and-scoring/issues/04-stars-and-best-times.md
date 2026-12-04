# 04: Stars and best times

**What to build:** Score each map room and boss, save the best result, and show it.

**Stars:** ★ cleared, ★★ no wrong munches, ★★★ no wrong munches and never caught by the monster. One wrong munch caps the room at ★. Bosses use the same rules across every wave. Work this out in `src/game` from what happened in the room (wrong munches and being caught are already events, `munchBad` and `caught`).

**Best time:** one per map room and boss, whatever grades are picked. A time is a new best only if its whole seconds, as shown, are lower than the saved best. A tie is not a new best.

**Saving:** add each room's most stars and best time to the saved progress. Bump the save version and upgrade version 1 saves with every `cleared` entry kept, and stars and times empty. A replay never lowers the stars or worsens the best time. Free play saves nothing.

**Display:**
- Win panel (from ticket 01): 3 star outlines fill in one at a time, each with a chime, and stars not earned stay grey. It shows the room's time, and "New best!" with its own sound when the record is beaten. Effects go through `cuesFor` and the synth, with no sound files.
- Room top bar: the room's best time next to the clock (from ticket 03), or nothing if there is no best yet.
- Room path: each room's and the boss's stars. No best times there.
- World map: each region's star total, for example `★ 11/18` (3 stars × 5 rooms and the boss).

There is no reward for earning every star.

**Blocked by:** 01, 03

**Status:** done

- [x] Star rules are a pure function with tests for all three levels, including a boss fight that spans waves.
- [x] A version 1 save loads with every cleared room and boss kept. Tests cover the upgrade, and that replays never lower stars or worsen the best time.
- [x] The win panel shows the stars filling in one by one with chimes, the time, and "New best!" with a sound only when the shown time beats the best.
- [x] The room shows its best time next to the clock. The room path shows stars. The world map shows a star total for each region.
- [x] Free play shows no stars or best times and saves nothing.
- [x] New text is in `strings.ts`, in English and Japanese.
- [x] The project notes (CLAUDE.md) describe the flow, clock and stars.

## Comments

Done. `stars(state)` in `src/game` counts `wrongMunches` and `timesCaught`. The save is version 2 with `records` (`{ stars, best }` per room or boss id, best in whole seconds). `recordResult` keeps the better of each and says whether the time beat an earlier best: a first win or a tie is not a new best. `regionStars` adds up a region's stars out of 3 for each room and the boss. The win panel takes a `Score` and fills the stars in 300ms apart, starting at 250ms, playing the new `star` cue (a step higher each time), then shows "New best!" with the `newBest` cue. The room bar's `#best` shows `🏆 m:ss`. Checked in the browser on a test save (the original save was restored afterwards).
