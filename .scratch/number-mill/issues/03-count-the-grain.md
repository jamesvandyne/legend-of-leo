# 03: Count the grain

**What to build:** A button beside the question covers the wheel with a picture of it in grains, so a child who doesn't know the fact can work it out.

**Picture:** 6 × 7 is **seven rows of six**, because in Japanese schools the first number is the size of each group. A line above says so in both languages. The answer itself isn't written.

**Button:** "Count the grain", which changes to "Back to the wheel" while the picture is up. The sacks still work with it open, and the picture closes when the next question comes. Using it costs nothing: a wheel can still be golden.

**Where to look:** `src/view/millView.ts` from ticket 01, and the grain in the mockup (`../../village-buildings/options.html`). Work out the rows in `src/content/mill.ts`, so ticket 04 can add other pictures there.

**Blocked by:** 01

**Status:** done

Design: `../spec.md`

- [x] The rows match the question for every fact, checked by tests: `a × b` has `b` rows of `a`.
- [x] 9 × 9 fits in the wheel's space at 375px, with grains big enough to count by finger.
- [x] Opening and closing it doesn't move the sacks or lose keyboard focus, and its state is read out (`aria-pressed` or the changed label, not both).
- [x] The picture has a text label ("7 rows of 6").
- [x] New text is in `strings.ts` in English and Japanese, and the project notes (CLAUDE.md) mention it.
