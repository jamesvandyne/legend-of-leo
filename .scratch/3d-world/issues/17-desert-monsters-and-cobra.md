# 17: Desert monsters and the cobra

**What to build:** Ten monsters in the desert, then the son's cobra, whose bite is blocked by answering a math question.

| | How many | Hits | |
|---|---|---|---|
| Scorpion | 4 | 2 | fast |
| Cactling | 3 | 3 | slow and grumpy |
| Sand slime | 3 | 2 | hops, like the forest's |

**The cobra** (King Cobra, 18 hits) rises out of the sand when all ten are beaten. From the drawing: a big coil with dark bands and a pointed tail, a tall neck with a thick band, a wide hood with a pale oval, two dark eyes, a smile and a forked tongue. It has its own snake-charmer music.

**The bite:** it sways, rears back with a hiss, and bites. Only a bite hurts, not its body. When it lands, the fight stops and a question shows with four answers and about 8 seconds:
- **Right:** blocked. It is knocked back and dizzy for a moment.
- **Wrong or too slow:** the answer shows, and he loses a whole heart.

**Questions:** use the Number Mill's facts, which already follow the selected grades: `wheelsFor(grades)`, `fact` and `sacksFor` in `src/content/mill.ts`. Don't port `cobraProblem`, which makes its own. Don't ask the same one twice in a fight until all have been asked.

This is the only countdown in the game. The project's clocks never count down, so watch how it feels when a child tries it.

Losing starts again at the cobra. Winning works like the forest's boss.

**Where to look:** `makeScorp`, `makeCactling`, `makeSandSlime`, `makeCobra`, `updateCobra`, `renderCobra`, `cobraBite` and `cobraAnswer` in the prototype.

**Blocked by:** 04, 06, 16

**Status:** ready-for-agent

Design: `../spec.md`

- [ ] Tests cover a right, a wrong and a late answer, nothing else moving meanwhile, and questions for each grade.
- [ ] Answers work with a tap, a click and the keys 1 to 4.
- [ ] The desert's tune comes back after a win, a loss, and leaving.
- [ ] The whole fight has been played through in the browser, on foot and on a camel, once won and once lost.
- [ ] The user's son has seen it and is happy with how it looks.
- [ ] New text is in `strings.ts` in English and Japanese, and the project notes (CLAUDE.md) are up to date.
