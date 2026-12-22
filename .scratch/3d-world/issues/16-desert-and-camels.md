# 16: The desert and its camels

**What to build:** A third stone in Maple Town goes to Sunny Dunes, a desert with a camel park.

**The desert:** dunes, three kinds of cactus, tumbleweeds rolling past, red mesas, and an oasis with palm trees where Leo can swim. Its own tune.

**Cacti:** running into one says "Ouch! Prickly cactus!", bounces him back and costs half a heart.

**The Camel Park:** a fenced, grassy park to the south where two camels wander. E beside one puts Leo on its hump and Sophie behind him. They can ride anywhere in the desert except the water, and out through the gate. E gets off. He can swing his sword and use his shield while riding.

No monsters until ticket 17.

**Where to look:** `genDesert`, `buildDesert`, `makeCamel`, `rideCamel`, `dismountCamel` and `animDesert` in the prototype. `petCamel` isn't used any more.

**Blocked by:** 05, 07

**Status:** ready-for-agent

Design: `../spec.md`

- [ ] Tests cover the cactus (half a heart, once per bump), riding, water, the gate, and getting off somewhere free.
- [ ] Losing or travelling while riding gets them off properly.
- [ ] The camera shows Leo clearly on the camel.
- [ ] New text is in `strings.ts` in English and Japanese, and the project notes (CLAUDE.md) are up to date.
