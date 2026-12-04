# 03: A clock in every room

**What to build:** A clock counting up in the room's top bar, shown as `m:ss` in whole seconds. It starts on Leo's first move or munch, not when the room appears, so reading the question (and the Volcano hint) is free. It stops when the room is won or lost. It never counts down.

The room state records when play started and the time it ended, using the game clock that is already passed in (`src/game` stays free of the DOM and of real time). The time a room took is then a pure value that ticket 04 can save and compare.

This ticket shows the clock only. Best times next to it, and on the win panel, come in ticket 04.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] Map rooms, bosses and free-play rooms show a clock that stays at `0:00` until Leo's first move or munch, then counts up in whole seconds.
- [ ] The clock stops at the moment of the winning munch, the last boss hit, or the last heart lost.
- [ ] The room's final time is part of the game state, with tests for when it starts and stops.
- [ ] The time formatting (`m:ss`, whole seconds, rounded down) is a pure function with tests.

## Comments
