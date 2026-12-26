# 19: Try it on a real iPad

**What to build:** Find out whether real iPads can run the 3D world, before too much is built on it.

Everything so far was tested on a computer without a graphics card. The project supports iPads back to iOS 12, and nobody knows whether one can draw this.

Open the branch's build on the oldest iPad in the house and on a newer one, and write down for each:
- does the forest open, and how long does it take?
- is it smooth when walking? Does it stay so after five minutes?
- do the stick and buttons work, two at a time?
- does the rest of the game still open as fast as before?

**If the old one struggles**, try in this order: a lower resolution, no shadows, less grass. If that isn't enough, decide whether the 3D world is only for newer iPads. Old ones would get the message from ticket 01.

**Where to look:** `R3.setPixelRatio`, `shadowMap` and the grass in `buildSmall` and `buildTerrain` in the prototype.

**Blocked by:** 01

**Status:** ready-for-human

Design: `../spec.md`

- [ ] Results for each iPad are in this ticket's comments.
- [ ] It is decided which iPads the 3D world is for, and the project notes say so.
