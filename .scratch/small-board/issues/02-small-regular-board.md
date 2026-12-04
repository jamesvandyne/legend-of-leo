# 02: Play regular rooms on a 5×4 board

**What to build:** Regular rooms (every region's map rooms, plus Free play's Kanji and Math rooms) are played on a 5×4 board with 6 correct squares. The board keeps the same width on screen, so each square is bigger. Boss rooms keep the 6×5 board with 8 correct squares, and so do their refilled question waves.

Decided with the user (grilling session):
- 5×4, bigger squares at the same width
- Free play counts as a regular room
- 6 correct squares per regular room (about the current density)
- Monster speed stays 1.6s per step, still starting in the far corner. Start corners don't change.

**Blocked by:** 01: Let each room choose its board size

**Status:** done

- [x] Map rooms and Free play rooms show a 5×4 grid with 6 correct squares
- [x] Boss rooms show 6×5 with 8 correct squares, both at the start and after each wave refill
- [x] Leo starts top-left and the monster bottom-right on both sizes. Sword knock-back uses the room's own corners.
- [x] The Volcano's burning answers work on both sizes
- [x] The CLAUDE.md Decisions record the two board sizes and correct counts. Next gains "Playtest the small board (chase feel, density)".

## Comments

Done in two commits. The first moves the correct-square count into the room's config (`correctSquares`). `generateRoom` now takes it next to the size, so each board can have its own count, and every room still had 8. The second sets `roomBoard` (5×4, 6 correct) on `defaultConfig` and `bossBoard` (6×5, 8 correct) on `bossConfig`. Boss wave refills use the boss room's own config, so they keep 6×5 and 8. Most game tests are laid out on 6×5, so they now use their own 6×5 config.

Checked in the browser: a Forest math room and Free play showed 20 squares in 5 columns with "Left: 6", Leo on 0 and the monster on 19. The Forest boss showed 30 squares in 6 columns, Leo on 0 and the boss on 29. There were no console errors. At an 800px-wide window the small grid is about 415px tall and the boss grid about 433px.

On the small board, regular Sea and Ice rooms still get 8 deep-water and 6 ice squares until ticket 03.
