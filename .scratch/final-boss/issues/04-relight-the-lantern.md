# 04: Relight the lantern

**What to build:** Each phase finished during the fight lights one lantern pane again.

Proposed placement, to adjust if it crowds a phone screen: a small four-pane lantern among the room's chips, dark at the start of a full run, lighting a pane in the phase's color after hits 2, 4, 6 and 8 with a sound. A continued run starts with the finished phases already lit. The world map's lantern is not changed.

**Blocked by:** 02

**Status:** ready-for-agent

Design: `../spec.md`

- [ ] The lantern shows only in the Ink King's fight and lights a pane at each finished phase.
- [ ] A continued run (ticket 03, if built) shows the right panes lit.
- [ ] It fits on a phone screen, and the sound goes through `cuesFor`.
