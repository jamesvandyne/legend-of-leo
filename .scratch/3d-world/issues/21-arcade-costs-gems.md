# 21: The arcade costs gems

**What to build:** Leo spends the gems he wins from monsters on the arcade's games.

**Blocked by:** 13, 14, 15

**Status:** done

Design: `../spec.md`

- [x] Each game says what it costs before Leo pays, and shows how many gems he has.
- [x] Without enough gems he can't play, and is told where to get some.
- [x] Tests cover spending gems.
- [x] New text is in English and Japanese, and the project notes (CLAUDE.md) are up to date.
- [ ] Children have played it.

## Comments

**2026-12-28, Claude:** Built. The user asked for time at the arcade to cost gems. The rest was chosen while building and is open to change:

- Leo pays for each go, not by the minute, since the cobra's question is the only countdown in the game.
- Paddle Ball and air hockey cost 3 gems a game, about one battle's worth, and the claw 1 a drop. Two players pay the same as one. The prices are in `src/arcade/prices.ts`.
- Leaving a game part-way gives nothing back. Pressing DROP while the claw is moving costs nothing.
- Gems still aren't saved, so they are gone when the page is closed.
- Checked in the browser at 375×667, 1024×700 and 667×375. Not checked: a real iPad.
