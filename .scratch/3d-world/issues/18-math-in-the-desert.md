# 18: Math games in the desert

**What to build:** The Number Mill stands by the oasis, and a striped tent has a calm version of the math rooms.

**Number Mill:** a hut with a turning wheel. It opens the Village's own mill screen, with the same save, and goes back to the desert the way ticket 08 does.

**Number Munch:** five boards in a row, each with a rule and a 5×4 board with 6 right answers. No monster, hearts, sword or clock, like the school's practice. A wrong munch says what the square really is. At the end it says how many boards had no wrong munch. Nothing is saved.

**Use the game's own rooms:** `generateRoom` with the `math` kind, and the calm rules of `dojoConfig`. The prototype's own questions (`MQ`) are not needed.

**Where to look:** `buildDesert` in the prototype for the hut and the tent. In the game: `openMill` and `startDojo` in `src/main.ts`, and `src/content/kinds/math.ts`.

**Blocked by:** 08, 16

**Status:** ready-for-agent

Design: `../spec.md`

- [ ] A golden wheel turned here is golden in the Village.
- [ ] Tests cover a round of five boards, and that they follow the highest selected grade.
- [ ] Monsters don't move while a game is open.
- [ ] New text is in `strings.ts` in English and Japanese, and the project notes (CLAUDE.md) are up to date.
