# 03: Add heart containers

**What to build:** Each boss beaten adds a heart container, from 3 up to 7.

**Blocked by:** 01

**Status:** done

Design: docs/world-design.md

- [x] Extra hearts apply in map rooms, boss rooms, replayed rooms and free play
- [x] Replaying a beaten boss adds nothing
- [x] A saved game that already beat the forest boss has 4 hearts
- [x] The player is told when they gain a heart

## Comments

Done. Decided with the user: hearts are worked out from the cleared list (`heartsFor` in `src/world`), not saved, so the save format is unchanged and old saves that beat the forest boss get 4. `heartGained` decides when to say "You got a heart container!". Not yet seen in the browser: the heart message after an actual boss win, and how 7 hearts fit on a phone.
