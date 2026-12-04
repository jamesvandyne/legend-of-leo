# 01: Prefactor to support multiple regions

**What to build:** Unlocking, bosses, saved progress and map messages work for any region, not just the forest. The player sees no change.

**Blocked by:** None (can start immediately)

**Status:** done

Design: docs/world-design.md

- [x] Room unlocking, boss waves and clear messages use whichever region is being played
- [x] No message or rule assumes the forest is the only region
- [x] Existing saved progress still loads
- [x] Existing tests pass, and a second region in a test behaves correctly
- [x] This is a pure refactor, with no functional change

## Comments

Done in a99b179. Rules and map news take the region being played (`mapNews` in `src/world`), each region's name and boss messages are in `regionStrings` in `src/text/strings.ts`, and the forest renders exactly as before. Saves are unchanged; a test checks room and boss ids stay unique across regions. `regionOf` was left out until the overworld needs it.
