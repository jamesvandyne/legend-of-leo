# 05: The shy blot ending

**What to build:** The last hit washes the ink away and leaves a tiny, shy blot who made the mess because it couldn't read. Leo teaches it.

## Questions to answer first

- How is it shown: a few short panels before the win panel, or inside the win panel?
- What exactly is said, in English and Japanese? Does the child do anything, such as munch one reading to teach the blot?
- Can it be skipped, and does it play on every win or only the first?
- What does the map look like afterwards (lantern, The Last Place, the blot)?

**Blocked by:** 01

**Status:** done

Design: `../spec.md`

- [x] The questions above are answered and written into the spec.
- [x] Beating the Ink King shows the ending in the win panel, titled "You did it!", skippable after the first win.
- [x] Each win saves the grades selected for it, and the world map shows a lit lantern under each of them. Tests cover the saving, older saves included.

## Comments

**2026-12-05, user (via Claude):** The map afterwards: a lit lantern shows under each grade button that was selected for the win ("per grade won"). Still unanswered: how the ending is shown, what is said and whether the child does anything, and whether it plays on every win and can be skipped. The proposed defaults were short picture panels before the win panel, just watching, and playing on every win with a Skip button.

**2026-12-05, user (via Claude):** The ending is part of the win panel. What is said: "You did it!". It can be skipped after the first time.

**2026-12-05, Claude:** Built. The panel (`endPanel.ts`) takes `ending: { skippable }`. In place of Leo cheering it plays a CSS scene: water washes down over the Ink King as he shrinks away, the blot (`sprites/blot.svg`) pops up, Leo slides in, and an open book appears between them. The scene has a screen-reader description (`strings.inkEnding`). The score, news, answers and buttons stay hidden until it ends (`ENDING_MS` = 3400, or at once with reduced motion). Skip shows when the Ink King was beaten before, gets focus after the usual 1s wait, and jumps to the scene's last picture. Saving: progress version 3 adds `inkKingGrades`; older saves load with none, and `recordInkKingWin` adds each grade selected for a win. The grade picker hangs a small lit lantern under each of those grades and adds "Ink King beaten" to its label. Every win counts, a continued one included. Checked in the browser: a first win played the scene with no Skip and showed "You did it!", the lanterns showed under the grades used (1 and 2) and the save became version 3, and a second win's Skip jumped to the end and focused World.
