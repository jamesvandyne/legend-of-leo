# 02: Play regular rooms on a 5×4 board

**What to build:** Regular rooms (every region's map rooms, plus Free play's Kanji and Math rooms) are played on a 5×4 board with 6 correct squares. The board keeps the same width on screen, so each square is bigger. Boss rooms keep the 6×5 board with 8 correct squares, and so do their refilled question waves.

Decided with the user (grilling session):
- 5×4, bigger squares at the same width
- Free play counts as a regular room
- 6 correct squares per regular room (about the current density)
- Monster speed stays 1.6s per step, still starting in the far corner. Start corners don't change.

**Blocked by:** 01: Let each room choose its board size

**Status:** ready-for-agent

- [ ] Map rooms and Free play rooms show a 5×4 grid with 6 correct squares
- [ ] Boss rooms show 6×5 with 8 correct squares, both at the start and after each wave refill
- [ ] Leo starts top-left and the monster bottom-right on both sizes. Sword knock-back uses the room's own corners.
- [ ] The Volcano's burning answers work on both sizes
- [ ] The CLAUDE.md Decisions record the two board sizes and correct counts. Next gains "Playtest the small board (chase feel, density)".
