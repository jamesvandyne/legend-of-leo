# 15: Air hockey

**What to build:** An air hockey table (エアホッケー) in the arcade, for one or two.

First to 7 goals. The harder the mallet moves, the harder the puck goes.
- **One player:** against the computer, Easy, Normal or Hard. Drag, or use the arrow keys or WASD.
- **Two players:** the arrow keys against WASD, or each dragging in their own half.

**Saved:** wins against the computer.

**Where to look:** `hockeyMenu`, `hockeyStart`, `hockGoal` and `hockLoop` in the prototype.

**Blocked by:** 13

**Status:** ready-for-agent

Design: `../spec.md`

- [ ] Tests cover the walls, hits, goals, and the end of a game.
- [ ] The puck never gets stuck or leaves the table, even hit hard into a corner.
- [ ] The table fits a phone held upright, and an iPad either way.
- [ ] New text is in `strings.ts` in English and Japanese, and the project notes (CLAUDE.md) are up to date.
