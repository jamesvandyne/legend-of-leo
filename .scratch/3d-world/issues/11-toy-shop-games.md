# 11: The Toy Shop's games

**What to build:** Two carnival games in the Toy Shop that win tickets.

**Whack-a-Slime:** 30 seconds on a mat with nine holes. Slimes pop up, faster as time goes on, and Leo bonks them with his sword. A gold one is worth 3. One ticket for every 3 points, rounded up. The best score is kept.

**Knock Down the Cans:** three balls and a pyramid of six cans. An arrow swings from side to side and he throws when it lines up; nothing aims for him. A can without support falls. All six down wins 5 tickets, three or more wins 1. A can must leave the shelf to count.

**Saved:** tickets and the best score, as a new version of the progress. Tickets buy nothing yet.

**Where to look:** `buildToys` and `updateMini` in the prototype, with `startWhack`, `startCans`, `endMini` and `canThrow`.

**Blocked by:** 03, 07

**Status:** done

Design: `../spec.md`

- [x] Tests cover scores, tickets, which cans fall, and saves from the version before.
- [x] All six cans can be knocked down with three good throws.
- [x] Leaving the shop in the middle of a game ends it and gives nothing.
- [x] A whole round of each has been played in the browser, up to the result.
- [x] New text is in `strings.ts` in English and Japanese, and the project notes (CLAUDE.md) are up to date.

## Comments

**2026-12-26, Claude:** Built.

- The room, both games, their sizes, speeds, timings and prizes are the prototype's.
- Quitting the 3D World in the middle of a round ends it with nothing, the same as walking out of the shop, and Leo is free to walk when he comes back.
- Knock Down the Cans keeps Leo at the line until the round is over, as in the prototype. Quit is the only way out before the third ball.
- A button still being pressed when a round ends doesn't start the next one: the stations rest for a second.
- Different from the prototype: the sign for the cans is on the front of the counter, since the awning hid it; the Whack-a-Slime sign is tipped back to be read from above; the bunting hangs a little lower, clear of the shop's sign; a ball rolls along the counter instead of sinking through it; the Tickets sign is a board with the saved tickets and best score; and Sophie waits between the two games while Leo plays.
- "Saves from the version before" are covered by the version 9 test in `tests/world/progress.test.ts`, since the fields came in with version 10.
- Checked: tests, where eight different seeds each knock down all six with three aimed throws, and 40 with random throws all come to an end. In the browser, stepping the clock with a script playing: a whole round of Whack-a-Slime (45 points, 15 tickets, new best), one of the cans won (6 down, 5 tickets) and one lost (none down), with what was saved after each. With real keys: both games started, one ball thrown, and both quit in the middle, which saved nothing. The way in from the town. Pictures at 375x667, 667x375, 760x560 and 1024x700.
- Not checked: a real iPad; a whole round by hand with keys or touch; how the sounds sound; and whether 45 points or three good throws are easy or hard for a child. On a phone held sideways, the round buttons are close to where Leo throws from.
- The last box is open because the project notes are left to whoever merges. The text is in `src/text/world3d/fair.ts`, in both languages.

For the project notes:
- **Players:** the Toy Shop (おもちゃ屋) in Maple Town has two games that win tickets, played by Leo in the room. Whack-a-Slime (スライムたたき): 30 seconds, nine holes, slimes faster and faster, 1 point each and 3 for a gold one, a ticket for every 3 points, rounded up. Knock Down the Cans (かんたおし): three balls, six cans, an arrow that swings; all six down wins 5 tickets, three or more wins 1. Leaving in the middle wins nothing. Tickets and the best score are saved and shown on a board in the shop; tickets buy nothing yet. Not playtested yet.
- **Code:** `rules/fair.ts` starts and ends a round (`state.fair`; `leaveFair`, `isPlaying`), with the games in `rules/whack.ts` and `rules/cans.ts`. A station with `{ type: "play", game }` starts one. The event `fairOver` has the result, which `main.ts` saves with `src/world/fairWins.ts`. The view is in `view/fair/`, `view/places/toys.ts` and `view/fairStatus.ts` (score and result).
