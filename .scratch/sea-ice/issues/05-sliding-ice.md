# 05: Add sliding ice

**What to build:** In Ice Mountain rooms and its boss, ice patches slide Leo one extra square.

**Blocked by:** 04

**Status:** done

Design: docs/world-design.md

- [x] Ice squares are clearly drawn and named for screen readers
- [x] Stepping onto ice, by keyboard or tap, slides Leo one more square the same way; he stops at the edge
- [x] Sliding into the monster counts as contact, so a charged sword swings
- [x] The monster does not slide; ice never starts under Leo or the monster
- [x] Ice stays put through boss waves; the count is a tuning value
- [x] Forest, Volcano, Sea and free play are unaffected
- [x] Rules are unit tested

## Comments

Done, with one reading of the design to confirm with the user: the slide happens when Leo steps **off** an ice square, not onto one. Sliding onto ice would mean he could never stop on an ice square away from the edge, so an answer there could never be munched and a room could become impossible. So Leo can stand on ice and munch, and his next step carries him two squares (one extra, never chained), stopping at the edge.

The rules are in `src/game`: `config.ice` holds the squares, and `moveTo` slides after a step off ice unless Leo met the monster on the first square (contact there stops him; a charged sword swings). A slip ends a tap-walk, because otherwise a walk toward a square between two ice squares would bounce forever. `scatterIce` retries until `allReachable` says every square can still be reached from Leo's start (a square ringed by ice could only be slid past). `iceTwist` (6 squares) is in `config.ts`. Ice is drawn pale blue with a sheen and read as "ice"; rooms start with "Slippery! When you step off ice, you slide one more square." Checked in the browser: a step off ice moved Leo two squares. Not playtested: whether kids understand stepping off (not onto) ice, and whether a slip ending a tap-walk feels fair.

The user confirmed the step-off rule.
