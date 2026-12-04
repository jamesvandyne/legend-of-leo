# 05: Open a playable Volcano

**What to build:** Beating the forest boss opens the Volcano: three rooms and a boss, without the twist yet.

**Blocked by:** 02

**Status:** done

Design: docs/world-design.md

- [x] Volcano is locked until the forest boss is beaten, including for existing saves that already beat it
- [x] Rooms are kanji, math, kanji and unlock in order
- [x] The boss has 3 HP and alternates kanji and math waves
- [x] Cleared rooms stay playable and progress is saved
- [x] Water and Ice still show as coming soon

## Comments

Done. The Volcano is `src/world/regions/volcano.json` (kanji, math, kanji rooms; a ready boss with kanji and math waves, using the shared 3 HP boss rules). Its place in `overworld.json` has `opensAfter: "forest"`, so `placeStatus` keeps it locked until the forest boss is beaten; older saves that beat it see it open. Decided with the user: a first forest boss win also says "You can go to the Volcano now!" after the heart and lantern messages. Region files are now picked up automatically. Not yet seen in the browser: that message after an actual boss win. The locked Volcano shows the same "locked" note as the final area; it doesn't say to beat the forest boss first. The Volcano still uses the forest's boss art and music (ticket 07) and has no twist yet (ticket 06).
