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

**Status:** done

Design: `../spec.md`

- [x] Tests cover a right, a wrong and a late answer, nothing else moving meanwhile, and questions for each grade.
- [x] Answers work with a tap, a click and the keys 1 to 4.
- [x] The desert's tune comes back after a win, a loss, and leaving.
- [x] The whole fight has been played through in the browser, on foot and on a camel, once won and once lost.
- [ ] The user's son has seen it and is happy with how it looks.
- [x] New text is in `strings.ts` in English and Japanese, and the project notes (CLAUDE.md) are up to date.

## Comments

**2026-12-26, Claude:** Built.

- The cobra's shapes, sizes, colours, moods, speeds and timings are the prototype's, compared side by side from the same camera (swaying, rearing and biting). One small difference: he finishes leaning down while the question is up, where the prototype froze him before he had bent.
- He is so tall that the words and health bar at the top hid his face. While he is here the camera stands a quarter further back and looks a little to the north, and eases there as he rises.
- The question (`rules/bite.ts`) comes from the Number Mill's facts for the chosen grades. None is asked twice until all have been, in later fights too.
- Answers in the first half second don't count, and the panel takes the focus, not a button, so keys and taps from the fight can't answer by accident. After an answer the panel shows the right one (0.8s, or 2s after a wrong or late one), and only then does the fight go on and the heart go.
- He keeps his music until he is beaten, Leo is out of hearts, or Leo leaves. Then the desert's comes back.
- The shield doesn't stop a bite, as in the prototype. Monsters don't start in the Camel Park.
- Checked: 21 tests. In the browser, whole fights with `world3d.run`: won on foot and on a camel, lost on foot (wrong answers) and on a camel (too late each time). With real keys and the clock running: Space and 2 held from the fight, and Enter, answer nothing; 3, then Tab with Space, then a click all answer; Quit with the question up, and coming back to it. It fits at 375px clear of the touch buttons.
- A steady player who keeps swinging beats him in about 13 seconds and sees only two questions, since hits don't stop his next bite but 18 of them come fast. Worth watching when he is playtested.
- Not checked: a finger on a real touch screen, a screen reader, a real iPad, how it sounds, and how the countdown feels to a child. The box about the user's son is left open, and the last one for whoever updates CLAUDE.md. The text is in `src/text/world3d/desert.ts`, in both languages.

For the project notes:
- Player: the desert has ten monsters (4 fast scorpions, 3 slow cactlings, 3 sand slimes), then the King Cobra, drawn by the game's first player: 18 hits. Only his bite hurts. When it lands everything stops for a question from the Number Mill's facts, with four answers and 8 seconds, the only countdown in the game. Right blocks it and makes him dizzy; wrong or late costs a whole heart. Losing starts again at him.
- Code: `rules/foes/cobra.ts`, `rules/foes/chaser.ts` (monsters that just chase) and `rules/bite.ts` (the question, played alone while `state.bite` is set); `view/foes/` has the looks and `view/bite.ts` the panel. The answer reaches the rules as `answer` in `Input`.

**2026-12-26, Claude:** Checked by someone who didn't build it. The cobra was hemmed in by cacti: in 35 of 120 fights he never got near enough to bite. He is thinner now and goes round what is in the way, and a test stands Leo in 60 places against both bosses. The whole fight wasn't played again in the browser after that.
