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

**Status:** done

Design: `../spec.md`

- [x] Tests check that every door and stone in every place leads somewhere that exists and that he can walk away from, and that he doesn't go straight back when he arrives.
- [x] A place is only built the first time he goes there.
- [x] Tests cover sleeping and fetch.
- [x] Leaving the 3D world from indoors and coming back works.
- [ ] New text is in `strings.ts` in English and Japanese, and the project notes (CLAUDE.md) are up to date.

## Comments

**2026-12-26, Claude:** Built.

- The town is the prototype's, square for square (compared by printing both maps), except: the park's squares for rides are left open for ticket 09, with no ball there yet, and no lamp stands in a shop's doorway (the prototype drew one in front of the Bakery that he walked through).
- Shop signs stand on the awnings, because the prototype's were half hidden by the roofs. A shop with no way in has a "Closed" board, which goes by itself once `OPEN` in `rules/places/town.ts` lists it.
- Skyline City's stone goes at (25.5, 23.5) and the desert's at (28.5, 23.5), as in the prototype. Both spots are kept clear, with a test.
- Sleeping gives half a heart every 1.1s and ends 2s after they are full. Any press gets him up, beside the bed.
- The ball (`rules/ball.ts`) is picked up, carried, thrown with grab or swing, bounces, and comes to rest. A test throws it from every square of the room in nine directions and it always ends where he can walk. Sophie can fetch it with `dogTakesBall` and `dogBringsBall`, but she isn't here yet, so nobody does: only those two functions are tested.
- Checked: looked at next to the prototype from the game's camera; walked forest, town, room and back with real keys; Quit from the room and coming back in.
- Not checked: a real iPad. Not playtested. The town has no tune of its own yet (ticket 06's music). The first visit to the town took 0.4s to make on a computer with no graphics card.
- The last box is left open for whoever updates CLAUDE.md. The text is in `src/text/world3d/town.ts`, in both languages.

For the project notes:
- Player: a stone west of where he starts in the forest leads to Maple Town, a safe town with a park and shops. In his own house (yellow, blue roof) he sleeps to get his hearts back and throws a red ball.
- Code: `rules/buildings.ts` has where doors are, `view/buildings.ts` draws houses and shop signs, `view/streets.ts` roads, lamps, benches and café tables, and `view/pile.ts` joins many small shapes into one mesh. `hints.ts` says what the grab button does.
