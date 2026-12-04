# 01: Win and lose panels that lead to the next room

**What to build:** When a room ends, open a panel over the board instead of only a line in the message bar.

- **Win panel:** "Room clear!" in English and Japanese, a fanfare, and Leo cheering. The map news, heart container and lantern-piece messages that `recordClear` returns now also appear on the panel. The buttons are **Next room** (focused), then **Map** and **Play again**.
- **Lose panel:** "Oh no!" in English and Japanese. The buttons are **Try again** (focused), then **Map**.

Both panels ignore keys and taps for about 1 second after they open. After that, Space or Enter presses the focused button and the arrow keys move between buttons. Room movement keys must not reach the board while a panel is open.

Where **Next** goes:
- From a map room, it goes to the next room in the region. After the last room, it goes to the boss.
- From a boss, it goes to the world map. If the win earned something new, the map celebrates it: the new lantern pane lights up and newly opened places pulse. The child picks where to go next.
- Replaying a cleared room works the same way: Next goes to the room after it.
- In free play, the buttons are **Next room** (another random room of the same kind) and **World**. There are no stars or times here, now or in ticket 04.

The panel needs a spot that can show stars and a time later (ticket 04), but for now it shows neither.

**Blocked by:** None (can start immediately)

**Status:** done

- [x] Winning a map room, boss or free-play room opens the win panel with Next focused. Losing opens the lose panel with Try again focused.
- [x] The panels ignore input for about 1 second. A held or mashed Space from the winning munch does not press Next.
- [x] Next goes to the next room, then the boss, then the world map, as described above. Play again and Try again restart the same room. Map goes to the region's room path, or to the world map from free play.
- [x] After a boss win, the world map plays the lantern-pane and opened-places celebration once.
- [x] All new text is in `strings.ts`, in English and Japanese with furigana, and buttons have no furigana where the existing rule says not to.
- [x] Choosing where Next goes is a pure function with tests. Panel drawing stays in `src/view`.
- [x] The old "press New room" path (`strings.pressNewRoom`) is removed or still makes sense.

## Comments

Done. `src/app/flow.ts` holds `Route`, `endChoices(route, won)` and `nextRoute(route)`, with tests. `src/view/endPanel.ts` draws the panel (a fixed overlay with a card), waits `PANEL_WAIT_MS` (1s) before taking clicks and focusing the first button, and moves focus with the arrow keys. Room keys are off while it is open. The world map takes the cleared list from before a boss win and marks newly enterable places and newly lit panes with `.new`, which pulse three times. `pressNewRoom` is gone: taps on a finished room do nothing, and the panel covers the board anyway. The New room button in the room stays. Checked in the browser: room win, Space on Next, arrow keys, free-play loss, boss win, and the world map celebration.
