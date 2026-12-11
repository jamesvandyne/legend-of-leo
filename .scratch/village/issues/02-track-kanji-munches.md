# 02: Track munches per kanji

**What to build:** Count every kanji munch in a kanji reading question and save the counts, so the Kanji Book (ticket 03) can show how well each kanji is known.

**Rules (pure, in `src/world` or a new module beside `progress.ts`):**
- In a kanji reading question, eating a kanji that has the asked reading is a **right** munch, and eating one that doesn't is a **wrong** munch. Math munches don't count.
- Right answers left on the board when a room ends don't count.
- Every kind of play counts: map rooms, boss waves, the Ink King and Free play.
- Score = right − wrong. The levels are **Unseen** (never munched), **Seen** (score ≤ 0), **Learning** (1–4) and **Mastered** (a score of 5 reached at least once).
- Mastered is never lost. **Rusty** means mastered and the most recent munch was wrong. A right munch clears it.
- Keep the mastery threshold (5) as one named constant to tune with kids.

**Saving:** progress version 4 adds a record per kanji (`right`, `wrong`, `mastered`, `rusty`). Versions 1–3 load with no kanji records. Save after each room ends, or on each munch if that's simpler, but don't lose munches from a room that was quit.

**Where to look:** `src/world/progress.ts` (`VERSION`, `parse`, `freshProgress`). Munches come from game events in `src/game` (`step`), which `main.ts` already passes to `messageFor` and `cuesFor`. Each kanji question's `isCorrect` is in `src/content/kinds/kanjiReading.ts`. Hook in where `main.ts` handles a munch, not inside the pure game rules, unless the event already carries the square's answer and whether it was right.

**Blocked by:** None

**Status:** wontfix

Design: `../spec.md`

- [ ] Pure functions for recording a munch and for a kanji's level, with tests for each level, the threshold, mastery never being lost, and rusty turning on and off.
- [ ] Progress version 4 saves and loads the records. Tests cover loading versions 1–3 (empty records) and unreadable records (fresh start, as now).
- [ ] Munches are recorded in map rooms, bosses, the Ink King and Free play, and math munches aren't. Checked in the browser by reading localStorage after a few munches.
- [ ] The project notes (CLAUDE.md) describe the tracking and the save version.

## Comments

**2026-12-12, user:** Keep the published Kanji Book (merged to `origin/main` on 2026-12-08) instead. Its stars already track each kanji. The version built to this ticket is on the local branch `village-own-book`.
