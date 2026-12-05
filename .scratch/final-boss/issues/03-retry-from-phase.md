# 03: Retry from the phase reached

**What to build:** After losing or quitting, the Ink King's fight starts again from the last phase reached.

A continued run starts at that phase's first hit, with that twist, full hearts, the sword gauge empty and a fresh clock. The hits of earlier phases stay done.

The phase reached is kept until the page is closed and is not saved. It applies to Try again and to entering from the world. A win forgets it, so Play again and later visits start at phase 1.

A continued run that wins marks the Ink King beaten and plays the ending, but earns no stars and records no time. Its win panel shows neither.

**Blocked by:** 02

**Status:** ready-for-agent

Design: `../spec.md`

- [ ] Try again, and re-entering from the world, start at the phase reached with the right hits left.
- [ ] A full run saves stars and best time. A continued run saves only cleared, and never changes earlier stars or time. Tests cover both.
- [ ] After a win the next fight starts at phase 1. Reloading the page does too.
