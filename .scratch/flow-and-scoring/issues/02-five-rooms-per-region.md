# 02: Five rooms per region

**What to build:** Each region gets 5 rooms before its boss, in the order kanji, math, kanji, math, kanji. Add `<region>-4` (math) and `<region>-5` (kanji) to every `src/world/regions/*.json`, after the existing rooms.

Older saves need no upgrade, because the unlock rules already work on the room list. Room 4 opens once room 3 is cleared. A boss already beaten stays cleared, so the regions it opened stay open.

One gap: `mapNews` returns `"newRoomOpen"` whenever the boss is already cleared, so clearing the new room 5 in a region whose boss is beaten would say a new room opened. Give that case its own message (for example "You cleared every room in the forest!") or no map news at all.

**Blocked by:** None (can start immediately)

**Status:** done

- [x] Every region has 5 rooms in the order kanji, math, kanji, math, kanji, then its boss.
- [x] A save with rooms 1 to 3 and the boss cleared loads with the boss still cleared, room 4 open and room 5 locked.
- [x] Clearing the last room in a region whose boss is already beaten gives a message that is true.
- [x] The room path draws 5 rooms and a boss without crowding, on a phone-sized screen too.
- [x] Tests cover the save case and the map news case.
- [x] The project notes (CLAUDE.md) say 5 rooms per region.

## Comments

Done. Every region file lists rooms 4 (math) and 5 (kanji) after room 3. `mapNews` returns a new `"allRoomsCleared"` when the boss is already beaten and every room is cleared, and each region's text has a `roomsCleared` line for it. The room path's nodes size to the screen (`--node`), and 6 nodes fit at 375px wide.
