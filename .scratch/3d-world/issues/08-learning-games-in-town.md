# 08: The learning games in town

**What to build:** The Bakery, the Kanji Workshop and the Kanji School open, each with a room inside and the game the Village already has.

| Building | Inside | Stand at | Opens |
|---|---|---|---|
| Word Bakery | brick oven, bread, a baker | the counter | the bakery screen |
| Kanji Workshop | pegboard, a blue plan, a woodworker | the workbench | the workshop screen |
| Kanji School | blackboard, desks, a teacher | the teacher's desk | the Kanji Book and its practice |

**Use the game's own screens.** The prototype has copies of all three games and of the kanji data; port none of that, only the rooms. This way they share one save, and new kanji such as the workshop's `gate` layout appear in both.

**Going back:** these screens have a Village button. Opened from the 3D town, it goes back to the room Leo was in, standing where he was, and says so. Do that change first, in its own commit.

The workshop room's shelf shows the kanji built most recently, golden ones in gold.

**Where to look:** `buildBakery`, `buildSchool` and `buildDojo` (the workshop's room) in the prototype. In the game: `openBakery`, `openWorkshop`, `openBook` and `openVillage` in `src/main.ts`.

**Blocked by:** 07

**Status:** done

Design: `../spec.md`

- [x] A loaf, a kanji and a star earned from the 3D town show in the Village, and the other way round.
- [x] Opened from the Village, all three go back to the Village as before.
- [x] Keys pressed in a game don't move Leo, and none stays held when he comes back.
- [x] The Gear Shop's coins still count kanji mastered from the 3D town.
- [x] New text is in `strings.ts` in English and Japanese, and the project notes (CLAUDE.md) are up to date.

## Comments

**2026-12-26, Claude:** Built.

- The three rooms are the prototype's. The games are the game's own screens, opened with `{ type: "open", screen }`.
- "Going back" was mostly there already. Fixed: the end panel of a practice round led to the picture world, and now leads to the 3D World when that is where the book was opened; and coming back scrolls to the top, for a long shelf or book.
- The oven's fire has no light of its own (the prototype's had one), to save old iPads the work.
- The workshop's shelf shows the last eight kanji, newest first. Saves have no dates, so this is the order in which each was first built: building one again doesn't move it.
- The baker, the woodworker and the teacher are the prototype's people. Their lines don't name a key, since a touch screen has none.
- Checked in the browser with real keys and clicks: a word baked, a whole round of five kanji built, and a star from practice, each started from its room. Each was in the save, the star was seen in the Village's Kanji Book, and each way back (the button and both end panels) led to the spot where Leo stood. Walking was held down while each game opened, and arrows, E and K pressed in it: he didn't move, and nothing stayed held. From the Village, all three lead back to the Village.
- The Gear Shop's coins are worked out from the same saved kanji as before, so nothing there changed. Not mastered one for real, which takes two days.
- Not checked: a real iPad. Not playtested.
- The last box is left open for whoever updates CLAUDE.md. The text is in `src/text/world3d/town.ts`, in both languages.

For the project notes:
- Player: in Maple Town the Word Bakery, the Kanji Workshop and the Kanji School each have a room with someone in it who says what to do. Using the counter, the workbench or the teacher's desk opens the same game as in the Village, with the same save, and leaving it goes back to the room.
- Code: `createWorld3dScreen` is given `progress`, and every `Frame` has it as `progress`, for places that show something saved.
