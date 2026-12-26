# 03: Rocks, shield, bushes and the pond

**What to build:** The rest of what Leo can do: throw small rocks, block with his shield, cut bushes and swim.

**Rocks:** E, L or C (or a Grab button) picks up a small rock and throws it. It aims itself at the nearest monster in front of him, or anyone very close, and a ring shows who.

**Shield:** hold F or Q (or a Shield button). It stops anything from the front with a clang, not from behind. He walks slower and can't swing.

**Bushes:** the sword cuts them, and they can drop a gem.

**Water:** he swims, slower, with ripples. He can't fight there, and drops a rock he is carrying. Monsters can't follow.

**Where to look:** `aimTarget`, `throwPebble`, `topUpPebbles`, `shieldBlocks`, `cutBush` and `addRipple` in the prototype.

**Blocked by:** 02

**Status:** done

Design: `../spec.md`

- [x] Tests cover who a rock aims at, blocking from each side, cutting a bush, and what swimming stops him doing.
- [x] Leo can get into and out of the water everywhere along its edge.
- [x] All four buttons fit beside the stick on a 375px screen without covering Leo.
- [ ] New text is in `strings.ts` in English and Japanese, and the project notes (CLAUDE.md) are up to date.

## Comments

**2026-12-26, Claude:** Built.

- **Cutting a bush** gives the place a new map without it, so everyone who reads `place.map` can walk there at once. It stays cut while the page is open, also when Leo goes away and comes back.
- **Swing throws too** when he carries a rock, as in the prototype, and all four buttons always show.
- **Rocks:** 45 in the forest, four of them near the start. New ones make up the number when he arrives and when monsters come back. A place says how many it has with `rocks`.
- **He can swim in any place that has water**, not only the forest.
- **Checked:** who a rock aims at, blocking from each side, cutting, and what swimming stops, in tests. A test walks him in and out at every open square along both ponds. In Chromium: the looks of all of it, and the buttons on a 375px touch screen.
- **Not checked:** a real iPad, and whether slime, shield and rocks are fun together. The last box is open because CLAUDE.md is left to whoever merges.

**For the project notes**

- Player: E, L, C or Grab picks up a small rock and throws it. It bends towards the nearest monster in front, or anyone very close, and a gold ring shows who. Holding F, Q or Shield stops anything from the front; he walks slower and can't swing. The sword and rocks cut bushes, which sometimes drop a gem. In water he swims, slower, can't fight, and loses the rock he carries. Not playtested yet.
- Code: `carry.ts` (picking up, aiming, throwing; another thing to carry goes in `Carry` and `view/carried.ts`), `rocks.ts`, `shield.ts` (`blocks`, `holdFast`), `bushes.ts`, `water.ts` (`isSwimming`); `view/bushes.ts` draws every place's bushes, so a place's own look must not, `view/ripples.ts`. `groundShare` is in `rules/map.ts` now.
