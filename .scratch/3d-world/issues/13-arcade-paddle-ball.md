# 13: The arcade and Paddle Ball

**What to build:** An arcade in the city, with one machine to play: a paddle and ball game for one or two.

**The arcade:** a purple building with a neon sign, and a sign near the stone pointing to it. Inside: neon, a patterned carpet, a row of machines for show, and the big blue one, whose screen plays by itself.

**Paddle Ball:** first to 7. The ball speeds up with each hit, and the edge of the paddle sends it off at an angle.
- **One player:** against the computer, Easy, Normal or Hard.
- **Two players:** W and S against the arrow keys, or each dragging on their own half of a touch screen.

**Saved:** wins against the computer.

**Name:** Paddle Ball, chosen by the user. The prototype calls it Pong.

**Where to look:** `buildArcade`, `animArcade` and the `pong…` functions in the prototype.

**Blocked by:** 12

**Status:** done

Design: `../spec.md`

- [x] Tests cover bounces, scoring, the end of a game, and that Easy can be beaten.
- [x] Two people can drag at the same time on a touch screen.
- [x] Its name isn't Pong anywhere a player can see.
- [ ] New text is in `strings.ts` in English and Japanese, and the project notes (CLAUDE.md) are up to date.

## Comments

**2026-12-26, Claude:** Built, except what belongs to Skyline City.

- The arcade is a room, `arcade`. Until the city is merged, its door leads to the forest, where a stone marked TEMPORARY leads to it. The purple building with its neon sign, and the sign near the city's stone, are left for the city: `neonSign` in `src/world3d/view/neon.ts` draws the signs.
- The page's name and way back sit beside the sound buttons, so the picture gets more room.
- The prototype's second light in the room is left out, and its one lamp is brighter instead, to keep it quick on old iPads.
- The number of players and the level are remembered until the page is closed, not saved: `fun3d` has no field for them.
- Checked: tests; whole games played in a browser at quick speed, one won on Easy (the win was saved and shown) and one lost on Hard; two fingers at once on a touch screen; the page at 375×667, 768×1024, 1024×700, 667×375, 760×560 and 320×480, where the game never scrolls (the menu does on the two smallest, but Start shows). The room was compared with the prototype side by side.
- Not checked: a real iPad, and how hard each level feels to a child.
- The last box is open because the project notes are left to whoever merges.

For the project notes:
- **Players:** The Skyline Arcade (スカイラインのゲームセンター) in Skyline City has machines to play for fun. Paddle Ball (パドルボール) is for one (against the computer: Easy, Normal or Hard) or two. First to 7. The ball speeds up with each hit, up to a limit, and the edge of the paddle sends it off at an angle. W and S or the arrow keys, or drag; with two players each has their own keys and half of the screen. Space or a tap serves. Wins against the computer are saved and shown in the menu. With reduced motion the ball doesn't flash and the arcade's screen stays still. Not playtested yet.
- **Code:** `src/arcade` has the arcade's games. Each has pure `rules.ts` and a `view.ts`; `index.ts` opens them on the one `#arcade` section of the page and gives them the game's clock. `stage.ts` fits the picture to the window, `controls.ts` follows keys, fingers and the mouse, and `matchMenu.ts` is the menu for games of one or two. Each game hands its events to a callback in `main.ts`, for sounds. `src/world/arcadeWins.ts` adds what is won to `fun3d`.
