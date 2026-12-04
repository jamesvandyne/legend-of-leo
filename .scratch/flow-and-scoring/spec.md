# Flow and scoring

Make winning and losing a room unmistakable and keep play moving forward, make each region longer, and give kids something to beat next time (stars and a best time).

Settled in a grilling session with the user on 2026-12-05.

## Flow

- Winning a room opens a "Room clear!" panel over the board (English and Japanese), with a fanfare and Leo cheering. **Next room** is focused, with **Map** and **Play again** below it.
- Losing opens an "Oh no!" panel with **Try again** focused and **Map** below it.
- Both panels ignore keys and taps for about 1 second, so mashing Space to munch can't press a button by accident. After that, Space or Enter presses the focused button.
- After the last room in a region, Next goes into the boss. After a boss win, Next goes to the world map. If the win earned something new, the map celebrates it: the new lantern pane lights up and newly opened places pulse. The child picks where to go next.
- Free play gets the same panels: **Next room** (another random room) and **World**. It has no stars or best times.

## Length

- Each region has 5 rooms (kanji, math, kanji, math, kanji), then its boss.
- New rooms are added after the old ones. With an older save, they appear locked in order. A boss already beaten stays beaten, and places already opened stay open.

## Clock

- A clock counts up in the room's top bar, with the room's best time next to it. It never counts down, so there is no running out of time.
- It starts on Leo's first move or munch, so reading the question (and the Volcano hint) is free.
- Times are shown in whole seconds (`1:23`). It's a new best only if the shown time is lower. A tie is not a new best.

## Stars

- ★ cleared, ★★ no wrong munches, ★★★ no wrong munches and never caught by the monster. One wrong munch caps the room at ★. Bosses use the same rules, so ★★★ on a boss is meant to be rare.
- On the win panel, 3 star outlines fill in one at a time, each with a chime. Stars not earned stay grey. The panel shows the time, and "New best!" with a sound when the record is beaten.

## Saving and display

- Saved for each map room and boss: the most stars ever earned and the best time. A replay never lowers either one. There's one best time per room, whatever grades are picked.
- Older saves upgrade without losing anything. Their stars and times start empty.
- The room path shows each room's stars. Best times are not shown there.
- The world map shows a star total for each region, for example `★ 11/18`.
- Getting every star earns no reward for now. A gold lantern pane is a possible later addition.

## Tickets

1. `issues/01-win-lose-panels.md`: win and lose panels and the Next flow
2. `issues/02-five-rooms-per-region.md`: 5 rooms per region
3. `issues/03-room-clock.md`: the clock in rooms
4. `issues/04-stars-and-best-times.md`: stars, best times, saving and display (blocked by 01 and 03)
