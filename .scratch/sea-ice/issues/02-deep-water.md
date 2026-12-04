# 02: Add deep water

**What to build:** In Sea rooms and its boss, deep water squares slow Leo down.

**Blocked by:** 01

**Status:** done

Design: docs/world-design.md

- [x] Deep water squares are clearly drawn and named for screen readers
- [x] Leaving one takes Leo about twice as long as a normal step, by keyboard or tap
- [x] A move pressed while wading happens when the wading ends, not lost
- [x] The monster is not affected; deep squares never start under Leo or the monster
- [x] Deep squares stay put through boss waves; timings and count are tuning values
- [x] Forest, Volcano and free play are unaffected
- [x] Rules are unit tested with time and randomness passed in

## Comments

Done. The rules are in `src/game`: `config.water` holds the deep squares and `wadeMs`, and `wadeUntil` on the room state says when Leo can step out. `deepWaterTwist` (8 squares, 360ms, twice `walkStepMs`) is in `config.ts`. `withTwist` now takes the rng and puts the deep squares where `scatter` says, never on the start squares; the config is made once per room, so boss waves keep them. An arrow pressed while wading becomes a one-square walk taken when the wading ends (the last key wins). Deep squares are drawn dark blue with white answers and read as "deep water" by screen readers; Sea rooms start with "Splash! Dark blue squares are deep water: slow to walk out of." Checked in the browser: a step out took about 360ms. Not playtested: whether 360ms is noticeable with keys (kids tapping fast barely feel it), and whether 8 squares is too many.
