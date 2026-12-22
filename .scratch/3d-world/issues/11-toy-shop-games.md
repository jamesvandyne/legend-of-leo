# 11: The Toy Shop's games

**What to build:** Two carnival games in the Toy Shop that win tickets.

**Whack-a-Slime:** 30 seconds on a mat with nine holes. Slimes pop up, faster as time goes on, and Leo bonks them with his sword. A gold one is worth 3. One ticket for every 3 points, rounded up. The best score is kept.

**Knock Down the Cans:** three balls and a pyramid of six cans. An arrow swings from side to side and he throws when it lines up; nothing aims for him. A can without support falls. All six down wins 5 tickets, three or more wins 1. A can must leave the shelf to count.

**Saved:** tickets and the best score, as a new version of the progress. Tickets buy nothing yet.

**Where to look:** `buildToys` and `updateMini` in the prototype, with `startWhack`, `startCans`, `endMini` and `canThrow`.

**Blocked by:** 03, 07

**Status:** ready-for-agent

Design: `../spec.md`

- [ ] Tests cover scores, tickets, which cans fall, and saves from the version before.
- [ ] All six cans can be knocked down with three good throws.
- [ ] Leaving the shop in the middle of a game ends it and gives nothing.
- [ ] A whole round of each has been played in the browser, up to the result.
- [ ] New text is in `strings.ts` in English and Japanese, and the project notes (CLAUDE.md) are up to date.
