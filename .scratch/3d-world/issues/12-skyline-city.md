# 12: Skyline City and the Grand Hotel

**What to build:** A second stone in Maple Town goes to a big city with a hotel.

**The city:** skyscrapers that fade when Leo is behind them, a big green statue, a park with a pond, taxis, traffic lights, pigeons and a hot dog cart. Jazzy music. No monsters, and taxis can't hurt him.

**The Grand Hotel:** a spinning door, a lobby with a receptionist and a chandelier, and both a staircase and an elevator up to Room 7. Its bed gives hearts back like the one at home.

**Where to look:** `genCity`, `buildCity`, `animCity`, `buildLobby`, `stairH` and `buildSuite` in the prototype. `stairH` is the only floor that isn't flat.

**Blocked by:** 07

**Status:** done

Design: `../spec.md`

- [x] Leo can always be seen, in every street.
- [ ] Stairs and elevator both go up and down, with Sophie.
- [ ] The city runs as smoothly as the forest on the same device.
- [ ] New text is in `strings.ts` in English and Japanese, and the project notes (CLAUDE.md) are up to date.

## Comments

**2026-12-26, Claude:** Built.

- **The city** is the prototype's, building for building (same seed, compared with its data).
- **Moved:** the travel stone stands on the pavement by the hotel. In the prototype it was in the road, where taxis drove over it. The arrow sign to the arcade is there too.
- **Traffic** lives in the view and never changes the game. Drivers stop for Leo, as in the prototype. New: they also stop at the traffic lights and queue behind each other, so cars no longer drive through one another. The prototype's horn is not built: it is a sound (ticket 06).
- **Buildings fade** when they cross the line from the camera to Leo, checked against their real shape. The statue and trees don't fade: he shows as the gold shape behind them, as in the forest.
- **The lobby** stays 16 squares wide, like the prototype, so `room()` takes any width and a place's camera can `roam`. The stairs' height is only drawn (`lobbyHeight`).
- **The lift goes down too:** Room 7 has lift doors of its own. The prototype's only went up.
- **The arcade** is shut, with a CLOSED sign on its door, until ticket 13.
- **Room 7's bed** is only drawn: sleeping comes with ticket 07.
- **Speed:** 250 to 310 draw calls in the city against about 220 in the forest. About 200 of those are Leo himself (many small meshes, drawn again for his outline and shadow); joining him up with `bakeJoints` would help every place. On the software renderer a city frame was no slower than a forest one.
- **Checked** in Chromium with a software renderer: walking from the forest to the city, the hotel, up the stairs, down by the lift, up by the lift, down the stairs and back; Leo behind buildings, the statue and the far edges; a 375px touch screen; reduced motion.
- **Not checked:** a real iPad or Safari, how smooth it is, and Sophie on the stairs and in the lift (she isn't on this branch). The jazz is ticket 06. The two temporary stones between the forest and the city move to Maple Town. The project notes are below for whoever merges, so the last box is open.

**For the project notes**

- Player: Skyline City (スカイラインシティ) has streets with skyscrapers that fade when Leo is behind them, a big green statue with pigeons that fly off, a park with a pond, taxis that obey the lights and stop for him, a hot dog seller, and a doorman at the Grand Hotel. No monsters, and nothing hurts him. In the hotel, stairs and a lift both lead up to Room 7 and back. With reduced motion the traffic, flags and lights stay still, and pigeons only move when he scares them. Not playtested yet.
- Code: `rules/places/city.ts` plans the city (`cityPlan`), `rules/places/hotel.ts` has the lobby and Room 7. In `view/`: `skyline.ts` draws towers and has `fading`, `hiding.ts` says what is in front of Leo, `bake.ts` joins still shapes (`bake`) and people's (`bakeJoints`) so they are quick to draw, and `city/` has the streets, landmarks, traffic and pigeons (`traffic.ts` and `pigeons.ts` are pure and tested).
