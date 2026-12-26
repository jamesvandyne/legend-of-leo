# 16: The desert and its camels

**What to build:** A third stone in Maple Town goes to Sunny Dunes, a desert with a camel park.

**The desert:** dunes, three kinds of cactus, tumbleweeds rolling past, red mesas, and an oasis with palm trees where Leo can swim. Its own tune.

**Cacti:** running into one says "Ouch! Prickly cactus!", bounces him back and costs half a heart.

**The Camel Park:** a fenced, grassy park to the south where two camels wander. E beside one puts Leo on its hump and Sophie behind him. They can ride anywhere in the desert except the water, and out through the gate. E gets off. He can swing his sword and use his shield while riding.

No monsters until ticket 17.

**Where to look:** `genDesert`, `buildDesert`, `makeCamel`, `rideCamel`, `dismountCamel` and `animDesert` in the prototype. `petCamel` isn't used any more.

**Blocked by:** 05, 07

**Status:** done

Design: `../spec.md`

- [x] Tests cover the cactus (half a heart, once per bump), riding, water, the gate, and getting off somewhere free.
- [x] Losing or travelling while riding gets them off properly.
- [x] The camera shows Leo clearly on the camel.
- [ ] New text is in `strings.ts` in English and Japanese, and the project notes (CLAUDE.md) are up to date.

## Comments

**2026-12-26, Claude:** Built.

- The desert is the prototype's, square for square, with the same 129 cacti (checked by running `genDesert` beside `desertPlan`), except that the trough and the hay in the park now stand on solid squares.
- A camel isn't something that has hold of Leo (`leo.busy`): he steers it. So there is a new field, `leo.mount`, the id of the camel he is on. `rules/walk.ts` uses it for his speed, and to keep out of water and stay on the ground. Sword, shield, monsters, gems and travel stones work with no change.
- Getting on and off are stations made as they are needed (`camelStation`), so the hint and the grab button work as everywhere.
- Left somewhere else, a camel walks home round the cacti and through the gate. In the prototype it walked through everything. Leo travelling or losing leaves it where it was, and Sophie is back beside him.
- A cactus pricks a rider too, as in the prototype. It takes half a heart, and not again for 1.6s.
- Tumbleweeds are in the rules, because one that rolls into Leo makes a sound. With reduced motion they lie still.
- `state.player` is new: the grades chosen (for ticket 17's questions) and whether to keep still. `world3d/index.ts` sets it each time the world is opened.
- Checked: 14 tests; looked at from the game's camera, on foot and riding each way, with sword and shield, getting off, the oasis, the park and the gate; a cactus in the browser. Drawing takes 159 to 167 calls and 90 to 99 for shadows, about the same as the forest (159 and 93) and the town (173 and 103).
- Not checked: a real iPad, and how it sounds. Not playtested. The last box is left open for whoever updates CLAUDE.md. The text is in `src/text/world3d/desert.ts`, in both languages.

For the project notes:
- Player: a third stone in Maple Town leads to Sunny Dunes, a desert with cacti that cost half a heart to run into, tumbleweeds, and an oasis to swim in. In the Camel Park to the south, E beside a camel puts Leo and Sophie on it. They can ride anywhere but the water, through the gate too, and he can still use his sword and shield. E gets off, and the camel walks home.
- Code: `rules/camels.ts`, `rules/cactus.ts`, `rules/weeds.ts` and `rules/places/desert.ts`, with the look in `view/places/desert.ts`, `view/cacti.ts`, `view/camels.ts`, `view/weeds.ts` and `view/camelSeat.ts` (how Leo sits). `leo.mount` is what he rides and steers himself; `leo.busy` is what has hold of him.
