# 07: Maple Town and Leo's house

**What to build:** A glowing stone in the forest takes Leo to a small, safe town, where he can go into his own house.

**Travel:** stepping on a stone fades to the other place. The prototype's "Go to…" button and T key are for testing and are not needed.

**The town:** streets, houses, trees, a fountain and people. No monsters and no fighting. Its own tune.

**Buildings:** make one way for a door to lead inside and back out, used by every building after this. Indoors, the camera stays still. This ticket opens only Leo's house (yellow walls, blue roof). The Bakery, Toy Shop, Kanji Workshop, Kanji School and coffee shop are there with signs, but closed.

**Leo's room:** a bed and a red ball.
- Sleeping gives his hearts back one at a time, while Sophie naps in her bed.
- He throws the ball and Sophie fetches it (once ticket 05 is in).

**Where to look:** `WORLD`, `genTown`, `genRoom`, `genHome`, `showWorld`, `setWorld` and `travel` in the prototype. The bed is in `updateRide` and the ball in `updateBall`.

**Blocked by:** 01

**Status:** ready-for-agent

Design: `../spec.md`

- [ ] Tests check that every door and stone in every place leads somewhere that exists and that he can walk away from, and that he doesn't go straight back when he arrives.
- [ ] A place is only built the first time he goes there.
- [ ] Tests cover sleeping and fetch.
- [ ] Leaving the 3D world from indoors and coming back works.
- [ ] New text is in `strings.ts` in English and Japanese, and the project notes (CLAUDE.md) are up to date.
