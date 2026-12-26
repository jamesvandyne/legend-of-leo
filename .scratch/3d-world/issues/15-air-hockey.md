# 15: Air hockey

**What to build:** An air hockey table (エアホッケー) in the arcade, for one or two.

First to 7 goals. The harder the mallet moves, the harder the puck goes.
- **One player:** against the computer, Easy, Normal or Hard. Drag, or use the arrow keys or WASD.
- **Two players:** the arrow keys against WASD, or each dragging in their own half.

**Saved:** wins against the computer.

**Where to look:** `hockeyMenu`, `hockeyStart`, `hockGoal` and `hockLoop` in the prototype.

**Blocked by:** 13

**Status:** done

Design: `../spec.md`

- [x] Tests cover the walls, hits, goals, and the end of a game.
- [x] The puck never gets stuck or leaves the table, even hit hard into a corner.
- [x] The table fits a phone held upright, and an iPad either way.
- [x] New text is in `strings.ts` in English and Japanese, and the project notes (CLAUDE.md) are up to date.

## Comments

**2026-12-26, Claude:** Built.

- The table, sizes, speeds and bounces are the prototype's. Changed, because in the prototype the puck could get stuck:
  - A slow puck near a wall drifts towards the middle, and one lying in a goal's mouth falls in.
  - A puck squeezed against a wall stops the mallet, so it can't be pushed off the table. The goal's posts are walls too.
  - The computer steps aside for a slow puck behind it.
- On Hard the computer now guards in front of its goal. In the prototype it followed the puck so far to the side that quick players beat Hard more often than Normal (11 against 3 of 30 pretend games).
- The table is drawn up to 520 wide, not 400, so it's bigger on an iPad.
- Checked: tests, including 400 hard shots in and near the corners, and whole pretend games at every level. In a browser at 375×667, games on Easy were won (and saved) and lost with the mouse, and two fingers moved both mallets at once. It fits without scrolling at 375×667, 768×1024, 1024×700, 667×375 and 760×560. At 320×480 it scrolls.
- Not checked: a real iPad, and how hard the levels feel to a child. In pretend games a quick hand won 22 of 30 on Easy, 3 on Normal and 2 on Hard, so Normal may be too hard.
- The last box is open because the project notes are left to whoever merges.

For the project notes:
- **Players:** Air hockey (エアホッケー) in the arcade is for one (against the computer: Easy, Normal or Hard) or two. First to 7 goals. The harder a mallet moves, the harder the puck goes. Drag, move the mouse, or use the arrow keys or W, A, S and D; with two players the bottom has the arrow keys, the top the letters, and each drags in their own half. A slow puck drifts away from the walls so it never gets stuck. Wins against the computer are saved and shown in the menu. With reduced motion the puck doesn't flash after a goal and the arcade's table stays still. Not playtested yet.
- **Code:** `src/arcade/hockey`, made like Paddle Ball. `tests/arcade/players.ts` has pretend players for both games, for trying out how hard a level is.
