# 14: The claw machine

**What to build:** A claw machine (クレーンゲーム) in the arcade, with prizes to keep.

Leo moves the claw left and right, then drops it. It closes on whatever is under it. The nearer the middle, the better the chance that it holds; otherwise the prize slips on the way up. What reaches the chute is his.

**Prizes:** Sophie, Dokka, the Slime King, Leo, a teddy bear, a duck, a slime and a star pillow. They pile up and get topped up.

**Saved:** how many of each he has, shown under the machine.

**Where to look:** `clawStart`, `clawLoop`, `drawPrize` and `PRIZES` in the prototype.

**Blocked by:** 13

**Status:** ready-for-agent

Design: `../spec.md`

- [ ] Tests cover the chance of holding, slipping, winning, and topping up, with a fixed random seed.
- [ ] A prize can't get stuck where the claw can't reach.
- [ ] Works with keys, mouse and touch.
- [ ] New text is in `strings.ts` in English and Japanese, and the project notes (CLAUDE.md) are up to date.
