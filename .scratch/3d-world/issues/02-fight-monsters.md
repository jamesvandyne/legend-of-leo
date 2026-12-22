# 02: Fight slimes and thornlings

**What to build:** The forest has 5 slimes and 3 thornlings. Leo swings his sword at them, and they can hurt him.

| | Hits | Moves |
|---|---|---|
| Slime | 2 | hops, towards Leo when he is near |
| Thornling | 3 | wanders, then chases him |

**Hearts:** three. A bump costs half a heart, knocks Leo back and leaves him safe for a second. He can jump over a monster.

**Sword:** Space, J or Z, or a Swing button. One swing hits each monster in front of him once and knocks it back. Beaten monsters can drop a gem or a heart.

**Losing:** "Oh no!" with Try again. Leo starts from the beginning of the path with full hearts, and **beaten monsters stay beaten**.

**Finding them:** the number left shows at the top. When none are on screen, a gold arrow at the edge points to the nearest.

Until ticket 04, clearing the forest says so and new monsters come after a few seconds.

**Where to look:** `spawnAll`, `makeSlime`, `makeThorn`, `drop` and `updateArrow` in the prototype. The monsters' behaviour and the sword are in `update`.

**Blocked by:** 01

**Status:** ready-for-agent

Design: `../spec.md`

- [ ] Tests cover a swing's reach, one hit per swing, knockback, safe time after a hit, jumping over a monster, drops, and trying again.
- [ ] A monster never starts close to Leo, or anywhere he can't reach.
- [ ] The arrow points the right way in every direction, and hides when a monster is on screen.
- [ ] Hearts, monsters left and gems are readable at 375px.
- [ ] New text is in `strings.ts` in English and Japanese, and the project notes (CLAUDE.md) are up to date.
