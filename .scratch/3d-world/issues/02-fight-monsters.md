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

**Status:** done

Design: `../spec.md`

- [x] Tests cover a swing's reach, one hit per swing, knockback, safe time after a hit, jumping over a monster, drops, and trying again.
- [x] A monster never starts close to Leo, or anywhere he can't reach.
- [x] The arrow points the right way in every direction, and hides when a monster is on screen.
- [x] Hearts, monsters left and gems are readable at 375px.
- [x] New text is in `strings.ts` in English and Japanese, and the project notes (CLAUDE.md) are up to date.

## Comments

**2026-12-26, Claude:** Built.

- **A kind of monster** is a rules file in `rules/foes/` listed in `kinds.ts`, and a look in `view/foes/`. Which live in a place is data: `foes` on the `Place`.
- **Each place keeps its own monsters and gems** (`here` in the state) while Leo is somewhere else. When he comes back or tries again, any within 4 squares of him are put at least 6 away.
- **A heart on the ground waits** while Leo has all of his. In the prototype it was used up for nothing.
- **The arrow** goes by where the monster is on the map, not on the screen: the prototype's pointed the wrong way for monsters behind the camera. It hides when any monster is in sight, not only the nearest.
- **Trying again** is the button, Space, J, Z or Swing, after a second, so a press meant for the sword doesn't start it.
- **Checked:** the rules in tests; in Chromium, all eight beaten and new ones coming, losing and trying again, and the look at 375px and 760px.
- **Not checked:** a real iPad, and whether it is fun. The last box is open because CLAUDE.md is left to whoever merges.

**For the project notes**

- Player: 5 slimes and 3 thornlings live in the 3D forest. Three hearts; a bump costs half and leaves Leo safe for a second. Space, J, Z or a Swing button swings the sword. Monsters can drop gems (green 1, blue 5: not saved, no use yet) and hearts. "Oh no!" starts him from the beginning of the path, and beaten monsters stay beaten. New ones come 7 seconds after the last. A gold arrow points to the nearest when none is in sight. Not playtested yet.
- Code: `rules/foes/` (one file a kind), `sword.ts`, `drops.ts`, `again.ts`, `here.ts` (what a place holds, put away when Leo leaves); `view/foes/`, `bursts.ts` (bits that fly up, by event), `status.ts` (hearts, monsters left, gems, "Oh no!"), `arrow.ts`, `keep.ts` (matches things in the state with things in the scene). Buttons over the picture hand presses to the rules through `press`.
