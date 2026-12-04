# 02: Add the picture overworld

**What to build:** The title page leads to a picture overworld where the player picks a region and then follows its room path.

**Blocked by:** 01

**Status:** done

Design: docs/world-design.md

- [x] Forest is open and leads to its existing room path, with a way back to the overworld
- [x] Volcano, Water and Ice show as coming soon
- [x] The final area shows as a locked spot
- [x] Works with keyboard and tap, and text is bilingual with furigana
- [x] Art is original

## Comments

Done. Places and their statuses are in `src/world` (`overworld.json`, `placeStatus`); the picture is an inline SVG in `src/view/overworldView.ts`. Decided with the user: Water is The Sea (海), Ice is The Ice Mountain (氷の山), the final area is The Last Place (さいごの場所), and the grade picker and Free play moved to the overworld. Space now presses focused buttons outside rooms. A place already shows as cleared once its boss is beaten, for the later lantern and Volcano tickets.
