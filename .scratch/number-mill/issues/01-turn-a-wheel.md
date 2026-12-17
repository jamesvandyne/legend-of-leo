# 01: Open the mill and turn a times-table wheel

**What to build:** The Number Mill replaces the "Coming soon" cottage on the village green. Picking it opens a page with a wheel for each times table from 2 to 9. Picking a wheel starts it: the wheel brings a paddle to the top, the question shows below, and tapping the sack with the answer lights the paddle.

**Village:** the stone mill, its water wheel, stream and sacks from the mockup, at the right spot. The wheel turns slowly, and stands still with reduced motion. Village goes back, with focus on the mill.

**Wheels page:** eight buttons, one per table ("6のだん / 6 times"). Until ticket 04, all eight show whatever grades are selected.

**A wheel:** nine paddles (× 1 to × 9), asked once each in random order, always turning the same way. A dark paddle shows `×7` and a lit one its answer. Below are the question and four different sacks: the right answer and three others from the same table, nearest facts first. A right sack lights the paddle and the next question comes after about 1.5s; taps during that wait do nothing. A wrong one shakes, and the bubble says "48 is 6 × 8. Try again!". Once the right one is found, the paddle lights.

When all nine are lit, the wheel spins once and goes back to the wheels page. Tickets 02 and 03 add the rest.

**Where to look:**
- Rules: new `src/content/mill.ts` (a wheel's facts and sacks) and `src/app/millRound.ts` (the round), both pure with `rng` passed in.
- Building: `BuildingKind` in `src/world/village.ts`, `village.json`, and `BUILDINGS` and `LABELS` in `src/view/villageView.ts`. `tests/world/village.test.ts` expects `comingSoon` on the right, so update it. Keep the `comingSoon` kind and its cottage for a later building.
- Page: a `mill` scene in `showScene`, opened from `enterBuilding` the way `openShop` is, with a section in `index.html`, a new `src/view/millView.ts` and the look in `styles.css` under `data-area="mill"`.
- Drawings: `../../village-buildings/options.html`, third column. It's a sketch: it uses `inset`, `gap` and `subgrid`, which iOS 12 lacks.
- Any timer must stop when the page is left, as `dojoTimer` does in `showScene`.

**Blocked by:** None (can start immediately)

**Status:** done

Design: `../spec.md`

- [x] The mill opens from the village by tap, Tab and Enter, and Village goes back to it.
- [x] Every table asks its nine facts once each. Each question has four different sacks and exactly one right, checked by tests over many random rounds.
- [x] A wrong sack says what it really is, and nothing is lost.
- [x] It plays by keyboard alone: focus goes to the first sack of each new question. The wheel has a text label ("3 of 9 paddles lit"), and messages are read out.
- [x] A right sack plays `yum` and a wrong one `wrong`. The map music plays.
- [x] It fits a 375px phone without scrolling sideways, and has fallbacks for the old-iPad styles.
- [x] With reduced motion, the wheel jumps instead of turning.
- [x] New text is in `strings.ts` in English and Japanese, with furigana.
- [x] The project notes (CLAUDE.md) describe the mill.
