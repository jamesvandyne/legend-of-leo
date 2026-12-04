# 04: Open a playable Ice Mountain

**What to build:** Beating the forest boss opens the Ice Mountain: three rooms and a boss, without the twist yet.

**Blocked by:** 01

**Status:** done

Design: docs/world-design.md

- [x] Ice Mountain is locked until the forest boss is beaten, including for existing saves that already beat it
- [x] Rooms are kanji, math, kanji and unlock in order
- [x] The boss has 3 HP and alternates kanji and math waves
- [x] No place shows as coming soon any more

## Comments

Done. The Ice Mountain is `src/world/regions/ice.json` with `opensAfter: "forest"` in `overworld.json`, so a first forest boss win now says "New places are open: The Volcano, The Sea, The Ice Mountain!". The `comingSoon` place kind is kept (tested with a made-up place) for later areas. It still uses the forest's boss and music (ticket 06) and has no twist yet (ticket 05).
