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

**Status:** ready-for-agent

Design: `../spec.md`

- [ ] A loaf, a kanji and a star earned from the 3D town show in the Village, and the other way round.
- [ ] Opened from the Village, all three go back to the Village as before.
- [ ] Keys pressed in a game don't move Leo, and none stays held when he comes back.
- [ ] The Gear Shop's coins still count kanji mastered from the 3D town.
- [ ] New text is in `strings.ts` in English and Japanese, and the project notes (CLAUDE.md) are up to date.
