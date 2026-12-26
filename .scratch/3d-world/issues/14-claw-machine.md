# 14: The claw machine

**What to build:** A claw machine (クレーンゲーム) in the arcade, with prizes to keep.

Leo moves the claw left and right, then drops it. It closes on whatever is under it. The nearer the middle, the better the chance that it holds; otherwise the prize slips on the way up. What reaches the chute is his.

**Prizes:** Sophie, Dokka, the Slime King, Leo, a teddy bear, a duck, a slime and a star pillow. They pile up and get topped up.

**Saved:** how many of each he has, shown under the machine.

**Where to look:** `clawStart`, `clawLoop`, `drawPrize` and `PRIZES` in the prototype.

**Blocked by:** 13

**Status:** done

Design: `../spec.md`

- [x] Tests cover the chance of holding, slipping, winning, and topping up, with a fixed random seed.
- [x] A prize can't get stuck where the claw can't reach.
- [x] Works with keys, mouse and touch.
- [x] New text is in `strings.ts` in English and Japanese, and the project notes (CLAUDE.md) are up to date.

## Comments

**2026-12-26, Claude:** Built.

- It plays like the prototype's: the same sizes, speeds, physics and chances (90% at the middle of a prize, down to 25% at its edge).
- New: it says "Nothing this time. Try again!" when the claw closes on nothing.
- Prizes won show as a row of small pictures with a count, so all eight kinds fit a phone. Their names are read out by screen readers and show under a mouse.
- The pile stays as it was left until the page is closed.
- Checked: tests, which also play 120 random drops and check after each that every prize can be reached and the top one picked up. 24 goes in a browser on a phone-size touch screen, half by holding the buttons and half by keys: prizes were won and slipped, and the wins were saved. The page at 375×667, 768×1024, 1024×700, 667×375 and 760×560 fits without scrolling. At 320×480 the prizes won are below the edge.
- Not checked: a real iPad, and whether the chance feels fair to a child.
- The last box is open because the project notes are left to whoever merges.

For the project notes:
- **Players:** The claw machine (クレーンゲーム) in the arcade: move the claw with ◀ ▶, the arrow keys or A and D, and drop it with the button, Space, Enter or ↓. It closes on the nearest prize; the nearer the middle, the better the chance that it holds (90% to 25%), otherwise the prize slips on the way up. Eight kinds of prize: Sophie, Dokka, the Slime King, Leo, a teddy bear, a duck, a slime and a star pillow. It tops itself up to eight, costs nothing, and what Leo has won is saved and shown under the machine. Not playtested yet.
- **Code:** `src/arcade/claw`: `rules.ts`, `prizes.ts` (`drawPrize`, for any canvas) and `view.ts`. Prizes are saved in `fun3d.prizes` by kind (`PRIZE_KINDS`; the Slime King is `slimeKing`).
