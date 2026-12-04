# 03: Scale the Sea and Ice twists for the small board

**What to build:** On the smaller board, the Sea and Ice twists cover about the same share of squares as before. Regular Sea rooms have 5 deep-water squares and regular Ice Mountain rooms have 4 ice squares. The Sea and Ice bosses (6×5) keep 8 deep-water and 6 ice squares.

**Blocked by:** 02: Play regular rooms on a 5×4 board

**Status:** done

- [x] Regular Sea rooms have 5 deep-water squares, and the Sea boss has 8. Neither is ever on a start square.
- [x] Regular Ice rooms have 4 ice squares, and the Ice boss has 6. Every square stays reachable on both sizes.
- [x] Tests cover the counts on each size
- [x] The CLAUDE.md Sea and Ice twist notes give the counts for both regular rooms and bosses

## Comments

Done in two commits. The first moves the deep-water and ice counts out of `deepWaterTwist`/`iceTwist` into the room's config (`twistSquares`), still 8 and 6 everywhere. `iceTwist` is gone, and `deepWaterTwist` keeps only `wadeMs`. The second sets regular rooms (`defaultConfig`) to 5 deep-water and 4 ice squares, and gives `bossConfig` its own 8 and 6. The world tests already check, for both configs, that the counts are right, that no twist square is on a start square, and that every square stays reachable with ice.

Checked in the browser: a regular Sea room had 5 deep-water squares on the 20-square board, and a regular Ice room had 4 ice squares. There were no console errors.
