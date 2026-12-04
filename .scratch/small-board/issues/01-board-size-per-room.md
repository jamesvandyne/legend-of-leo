# 01: Let each room choose its board size

**What to build:** A room's board shape (columns × rows) is part of how the room is set up, instead of one 6×5 size fixed for the whole game. Everything that depends on the board follows the room's shape: movement and edges, the corners (sword knock-back), the monster's start square, the room generator's square count, deep water and ice placement (including the "every square reachable" check), the drawn grid and its column count. Every room still uses 6×5, so the game plays exactly as before. This is a refactor only, with no change in behaviour, and lands as its own commit.

**Blocked by:** None (can start immediately)

**Status:** done

- [x] No module-wide board size is left. Board geometry works from a shape given to it.
- [x] The room view redraws its grid for each room's shape, and the grid's columns come from the shape, not a fixed CSS value
- [x] Every room (map, boss, free play, every region) still plays on 6×5 with 8 correct squares
- [x] Existing tests pass. New tests cover geometry (edges, corners, neighbours, farthest corner) on a non-6×5 shape such as 5×4.

## Comments

Done. A `Board` (`cols`, `rows`) is now part of `GameConfig`, with `DEFAULT_BOARD` set to 6×5. Every geometry function takes the board as its first argument. The `playerStart`/`monsterStart` fields are gone: `startSquares(board)` gives top-left and bottom-right, so a smaller board can't leave the monster on a square that isn't there. `scatter`, `scatterIce`, `landing` and `allReachable` take the board, and `withTwist` uses the config's board. The room view builds its squares and column count in `showRoom` for each room's board, and the CSS no longer fixes 6 columns. `main.ts` builds the config before the question so the generator gets the board's size.

`CORRECT_PER_ROOM` is still a single constant (8). Ticket 02 will need a count per board.
