# 06: Music and sound

**What to build:** The forest has its own tune, a battle theme when a monster is close, and effects for everything so far.

**Music:** a calm but bouncy forest tune. When a monster comes near, it changes to a separate battle theme, then drifts gently back once Leo is safe. The two must be clearly different: the user turned down versions that were too calm, too happy, too scary, and too alike. Copy the prototype's notes rather than writing new ones.

**What is new:** `synth.ts` plays one track at a time and starts it from the beginning. This needs two that keep time together and fade between. If that needs a refactor, commit it first by itself.

**Effects:** every sound in the prototype's forest as a named cue. The Sound and Music toggles work, and the 3D world's screen shows them.

**Where to look:** `THEMES`, `LEAD`, `BASS`, `ARP`, the danger parts and `setDanger` in the prototype. In the game, `src/sound/music.ts` holds tunes as note strings and `cues.ts` turns events into effects.

**Blocked by:** 02

**Status:** ready-for-agent

Design: `../spec.md`

- [ ] Tests check that every track parses and its voices are the same length, and which cue each event makes.
- [ ] The change to the battle theme and back has no gap or click, and doesn't flicker when a monster stands at the edge of the range.
- [ ] The picture world's music sounds as before.
- [ ] Turning Music off during a battle and on again after plays the right tune.
- [ ] New text is in `strings.ts` in English and Japanese, and the project notes (CLAUDE.md) are up to date.
