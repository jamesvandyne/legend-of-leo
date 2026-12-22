# 03: Rocks, shield, bushes and the pond

**What to build:** The rest of what Leo can do: throw small rocks, block with his shield, cut bushes and swim.

**Rocks:** E, L or C (or a Grab button) picks up a small rock and throws it. It aims itself at the nearest monster in front of him, or anyone very close, and a ring shows who.

**Shield:** hold F or Q (or a Shield button). It stops anything from the front with a clang, not from behind. He walks slower and can't swing.

**Bushes:** the sword cuts them, and they can drop a gem.

**Water:** he swims, slower, with ripples. He can't fight there, and drops a rock he is carrying. Monsters can't follow.

**Where to look:** `aimTarget`, `throwPebble`, `topUpPebbles`, `shieldBlocks`, `cutBush` and `addRipple` in the prototype.

**Blocked by:** 02

**Status:** ready-for-agent

Design: `../spec.md`

- [ ] Tests cover who a rock aims at, blocking from each side, cutting a bush, and what swimming stops him doing.
- [ ] Leo can get into and out of the water everywhere along its edge.
- [ ] All four buttons fit beside the stick on a 375px screen without covering Leo.
- [ ] New text is in `strings.ts` in English and Japanese, and the project notes (CLAUDE.md) are up to date.
