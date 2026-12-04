# 06: Add burning answers

**What to build:** In Volcano rooms and its boss, one square at a time glows and then swaps its answer with another.

**Blocked by:** 05

**Status:** ready-for-agent

Design: docs/world-design.md

- [ ] One uneaten square, right or wrong, glows for about 4s and then swaps with another uneaten square
- [ ] This happens about every 8s and does no damage
- [ ] The player's square is never picked to burn or to swap with, even if they move there during the glow
- [ ] Timings are tuning values
- [ ] Forest rooms and free play are unaffected
- [ ] Rules are unit tested with time and randomness passed in
