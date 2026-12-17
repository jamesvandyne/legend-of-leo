# 02: Finish a wheel and keep it

**What to build:** Missed facts come back, a finished wheel opens a panel, and the game remembers which wheels are finished or golden.

**Missed facts:** a fact whose first sack was wrong doesn't light its paddle when the right one is found. It comes back once, after all the others. That time the paddle lights when the right sack is found, even after another miss.

**Panel:** when every paddle is lit, the wheel spins once with a new `splash` sound, then the end panel opens. It lists the wheel's facts with the missed ones marked, and says if the wheel is golden. Buttons: **Next wheel** (focused), **Spin again** and **Wheels**. Next wheel is the first one not finished, in page order, then the first not golden, then another at random.

**Finished and golden:** finished means every paddle was lit. Golden means every first sack in the run was right. A golden wheel never turns back, and a finished one can become golden later. The wheels page shows each as not started, finished or golden, and not by colour alone. When all the times tables are golden, they get a seal, like a grade in the Kanji Book.

**Leaving part-way:** the lit paddles, the missed facts and what is still to ask are kept until the page is closed, one run per wheel, not saved. Coming back carries on, and can still be golden. Spin again always starts fresh.

**Where to look:**
- The end panel (`src/view/endPanel.ts`) is inside `<section id="room">` in `index.html`, so it's hidden outside rooms. Move it out of that section first, as its own commit, and check that rooms and school practice still show it.
- `answers` in `PanelContent` already lists right and wrong munches; see if its table fits before adding another.
- Saving is in `src/world/progress.ts`: bump `VERSION` to 7, add `wheels: Record<string, "finished" | "golden">` with keys like `x6`, and load older saves with none. `recordResult` shows the pattern for never going down.
- Sounds: `CueName` in `src/sound/cues.ts` and `synth.ts`.

**Blocked by:** 01

**Status:** done

Design: `../spec.md`

- [x] A missed fact comes back exactly once, after the others. Tests cover no misses, one, and all nine, and missing a fact both times.
- [x] Only a run with no misses is golden, including one left and carried on. Tests cover it.
- [x] A version 6 save loads with its progress intact and no wheels, and finished and golden wheels survive a reload.
- [x] The panel ignores input for 1s, like the others, and its three buttons go to the right places.
- [x] Finishing a wheel changes no kanji stars, coins or map progress.
- [x] The seal shows when all eight tables are golden.
- [x] New text is in `strings.ts` in English and Japanese, and the project notes (CLAUDE.md) are up to date, save version included.
