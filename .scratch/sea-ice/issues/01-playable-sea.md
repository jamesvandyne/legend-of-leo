# 01: Open a playable Sea

**What to build:** Beating the forest boss opens the Sea: three rooms and a boss, without the twist yet.

**Blocked by:** None (can start immediately)

**Status:** done

Design: docs/world-design.md

- [x] Sea is locked until the forest boss is beaten, including for existing saves that already beat it
- [x] Rooms are kanji, math, kanji and unlock in order
- [x] The boss has 3 HP and alternates kanji and math waves
- [x] A first forest boss win names every place it opened in one message
- [x] Ice still shows as coming soon

## Comments

Done. The Sea is `src/world/regions/sea.json` (kanji, math, kanji; a ready boss with kanji and math waves) and its place in `overworld.json` has `opensAfter: "forest"`, so saves that already beat the forest boss see it open. The Volcano's own "You can go to the Volcano now!" is replaced by one message naming every place a boss win opened ("New places are open: The Volcano, The Sea!"), built with a new `concat` text helper so each name keeps its furigana. The Sea still uses the forest's boss and music (ticket 03) and has no twist yet (ticket 02).
