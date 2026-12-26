# 18: Math games in the desert

**What to build:** The Number Mill stands by the oasis, and a striped tent has a calm version of the math rooms.

**Number Mill:** a hut with a turning wheel. It opens the Village's own mill screen, with the same save, and goes back to the desert the way ticket 08 does.

**Number Munch:** five boards in a row, each with a rule and a 5×4 board with 6 right answers. No monster, hearts, sword or clock, like the school's practice. A wrong munch says what the square really is. At the end it says how many boards had no wrong munch. Nothing is saved.

**Use the game's own rooms:** `generateRoom` with the `math` kind, and the calm rules of `dojoConfig`. The prototype's own questions (`MQ`) are not needed.

**Where to look:** `buildDesert` in the prototype for the hut and the tent. In the game: `openMill` and `startDojo` in `src/main.ts`, and `src/content/kinds/math.ts`.

**Blocked by:** 08, 16

**Status:** done

Design: `../spec.md`

- [x] A golden wheel turned here is golden in the Village.
- [x] Tests cover a round of five boards, and that they follow the highest selected grade.
- [x] Monsters don't move while a game is open.
- [x] New text is in `strings.ts` in English and Japanese, and the project notes (CLAUDE.md) are up to date.

## Comments

**2026-12-26, Claude:** Built.

- The mill is the Village's own screen, opened from its hut with the same save, and its way out says "3D World".
- Number Munch (`src/app/munchRound.ts`) makes five boards with `generateRoom` and the `math` kind, with the calm rules of `dojoConfig` on a 5×4 board. No question comes twice in a round. `main.ts` plays it as it does the school's practice, and the two now share `showCalmStep`.
- The end panel says how many boards had no wrong munch, and lists the answers board by board like a math room's. Quit goes back to the desert.
- The questions follow the highest grade chosen on the world page.
- Two signposts on the path show the way, as in the prototype.
- Checked: 3 tests of a round. In the browser with real clicks: a golden wheel at the desert's mill is golden in the Village's; five boards of Number Munch played to the end, wrong munches too; no clock, pause, sword or hearts; and monsters and camels stay still while either game is open and move again after.
- Not checked: a real iPad. Not playtested. The last box is left open for whoever updates CLAUDE.md. The text is in `src/text/world3d/desert.ts`, in both languages.

For the project notes:
- Player: by the oasis is the Number Mill, the same one as in the Village. The striped tent has Number Munch: five calm 5×4 math boards in a row, with no monster, hearts, sword or clock, and nothing saved. It ends by saying how many boards had no wrong munch.
- Code: `src/app/munchRound.ts` has Number Munch's rounds, and `view/desertGames.ts` draws the hut and the tent.
