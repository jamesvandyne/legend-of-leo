# 03: Retry from the phase reached

**What to build:** After losing or quitting, the Ink King's fight starts again from the last phase reached.

A continued run starts at that phase's first hit, with that twist, full hearts, the sword gauge empty and a fresh clock. The hits of earlier phases stay done.

The phase reached is kept until the page is closed and is not saved. It applies to Try again and to entering from the world. A win forgets it, so Play again and later visits start at phase 1.

A continued run that wins marks the Ink King beaten and plays the ending, but earns no stars and records no time. Its win panel shows neither.

**Blocked by:** 02

**Status:** done

Design: `../spec.md`

- [x] Try again, and re-entering from the world, start at the phase reached with the right hits left.
- [x] A full run saves stars and best time. A continued run saves only cleared, and never changes earlier stars or time. Tests cover both.
- [x] After a win the next fight starts at phase 1. Reloading the page does too.

## Comments

**2026-12-05, Claude:** Built. `phaseStartHp(phase)` in `src/world` gives the hits left at a phase's start (8, 6, 4, 2). `main.ts` keeps `phaseReached` in memory, sets it at each phase change and resets it on a win. `start()` sets the new room's `bossHp` to that phase's start, so the boss meter still shows 8 with the earlier hits done. `recordWin(progress, id, run)` in `progress.ts` takes `null` for a continued run and only marks the boss cleared. A continued start also says the phase's twist hint after the intro. The ending is ticket 05, so a continued win only shows the usual win panel for now. Checked in the browser with a temporary debug hook: Quit at the sea phase, then re-entering, started with 4 of 8 hits left, the sea's water, full hearts and a fresh clock. Try again after a loss did the same. A continued win showed no stars or time and left a saved 2★ / 5:00 alone, Play again went back to the forest, and a full run then saved 3★ and its time.
