# 04: Relight the lantern

**What to build:** Each phase finished during the fight lights one lantern pane again.

Proposed placement, to adjust if it crowds a phone screen: a small four-pane lantern among the room's chips, dark at the start of a full run, lighting a pane in the phase's color after hits 2, 4, 6 and 8 with a sound. A continued run starts with the finished phases already lit. The world map's lantern is not changed.

**Blocked by:** 02

**Status:** done

Design: `../spec.md`

- [x] The lantern shows only in the Ink King's fight and lights a pane at each finished phase.
- [x] A continued run (ticket 03, if built) shows the right panes lit.
- [x] It fits on a phone screen, and the sound goes through `cuesFor`.

## Comments

**2026-12-05, Claude:** Built, as proposed. Refactor first, in its own commit: the lantern drawing moved to `src/view/lantern.ts`, with panes as objects that can carry a tint class. Then: `phaseEnds()` (6, 4, 2, 0) and `fightLantern(hpLeft)` in `src/world`. The chip is `#fight-lantern`, drawn by `view.showLantern(panes | null)`, and is hidden outside the Ink King's fight. Main redraws it when the boss's hits change, and a newly lit pane pulses like the world map's. The sound is a `paneLit` cue: `cuesFor` plays it when a `bossHit` lands on one of `ctx.paneLitAt`, before the victory fanfare on the last hit. On a 375px screen the clock already wrapped onto its own row next to 8 boss hearts, so the lantern sits beside the boss chip and adds no height. Checked in the browser with a temporary debug hook: panes lit after hits 2 and 4 in forest green and volcano orange, a continued run from the sea started with two lit, the last hit lit the fourth, and the forest boss showed no lantern. The chime was not listened to.
