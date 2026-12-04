# 01: Prefactor to support multiple regions

**What to build:** Unlocking, bosses, saved progress and map messages work for any region, not just the forest. The player sees no change.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

Design: docs/world-design.md

- [ ] Room unlocking, boss waves and clear messages use whichever region is being played
- [ ] No message or rule assumes the forest is the only region
- [ ] Existing saved progress still loads
- [ ] Existing tests pass, and a second region in a test behaves correctly
- [ ] This is a pure refactor, with no functional change
