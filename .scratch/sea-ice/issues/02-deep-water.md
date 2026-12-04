# 02: Add deep water

**What to build:** In Sea rooms and its boss, deep water squares slow Leo down.

**Blocked by:** 01

**Status:** open

Design: docs/world-design.md

- [ ] Deep water squares are clearly drawn and named for screen readers
- [ ] Leaving one takes Leo about twice as long as a normal step, by keyboard or tap
- [ ] A move pressed while wading happens when the wading ends, not lost
- [ ] The monster is not affected; deep squares never start under Leo or the monster
- [ ] Deep squares stay put through boss waves; timings and count are tuning values
- [ ] Forest, Volcano and free play are unaffected
- [ ] Rules are unit tested with time and randomness passed in
