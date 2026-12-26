# 06: Music and sound

**What to build:** The forest has its own tune, a battle theme when a monster is close, and effects for everything so far.

**Music:** a calm but bouncy forest tune. When a monster comes near, it changes to a separate battle theme, then drifts gently back once Leo is safe. The two must be clearly different: the user turned down versions that were too calm, too happy, too scary, and too alike. Copy the prototype's notes rather than writing new ones.

**What is new:** `synth.ts` plays one track at a time and starts it from the beginning. This needs two that keep time together and fade between. If that needs a refactor, commit it first by itself.

**Effects:** every sound in the prototype's forest as a named cue. The Sound and Music toggles work, and the 3D world's screen shows them.

**Where to look:** `THEMES`, `LEAD`, `BASS`, `ARP`, the danger parts and `setDanger` in the prototype. In the game, `src/sound/music.ts` holds tunes as note strings and `cues.ts` turns events into effects.

**Blocked by:** 02

**Status:** done

Design: `../spec.md`

- [x] Tests check that every track parses and its voices are the same length, and which cue each event makes.
- [x] The change to the battle theme and back has no gap or click, and doesn't flicker when a monster stands at the edge of the range.
- [x] The picture world's music sounds as before.
- [x] Turning Music off during a battle and on again after plays the right tune.
- [x] New text is in `strings.ts` in English and Japanese, and the project notes (CLAUDE.md) are up to date.

## Comments

**2026-12-26, Claude:** Built, for every place and not only the forest. **Nobody has listened to it yet**: it was only measured.

- **Tunes** are in `src/sound/music3d.ts`, note for note the prototype's: forest (the arcade plays it too), town (and home and shops), city (and hotel and coffee shop), desert, the cobra's own, and one battle theme for both the forest and the desert, as in the prototype. They have its softer tone and faint echo.
- **The battle** plays in time with the calm tune all along, and only the loudness changes. `synth.ts` takes a `Tune`: a track, a battle track, and how much danger there is.
- **Danger** is a number in the state (`rules/danger.ts`). It starts when a monster is within 5.5 squares and ends past 7.
- **Effects:** 82 named cues in `src/sound/effects3d.ts`, with the prototype's notes. Where it picked a random height, there is one fixed height. `src/world3d/sound.ts` says which event makes which.
- **Waiting for other tickets:** `nearestFoe` and `cobraIsHere` in `rules/foes.ts` find nobody yet, so the battle and the cobra's tune don't play in the game so far. Most cues have no event yet. `hello` (someone starts to talk) can't be hooked up by an event as it is, because only `view/people.ts` knows.
- **Quiet effects:** the balance between effects and music is the prototype's, which makes them much quieter than the rest of the game's (Leo's "hurt" is about a seventh as loud). If they are too quiet, raise `LOUDNESS` in `effects3d.ts`.
- **Checked:** tests for tracks, cues, danger and the fade. The picture world's 13 tracks schedule exactly the same notes and loudness as before, compared with the old `synth.ts` over a minute of each. In Chromium, rendered offline: no gap or click in the fades, in turning music off and on in a battle, or in changing tune, and the tunes are about as loud as the picture world's. In the page: both toggles, changing place, opening the bakery and coming back, and leaving.
- **Not checked:** by ear, in Safari, on an old iPad (the forest keeps nine voices going, where the picture world has two or three), or with a real monster.
- **No new text** was needed: the two icons are in the top corner as everywhere.

For the project notes:

- 3D World: each place has its own tune, softer than the picture world's. In the forest and the desert it fades to a battle theme when a monster comes near, and drifts back when Leo is safe. Sound and Music toggles work there. Not listened to yet.
- `src/sound/music3d.ts` and `effects3d.ts` have the 3D World's tunes and effects; `src/world3d/sound.ts` picks them from its events and state (pure, like `cuesFor`). `synth.ts` can play two tracks in time and fade between them.

**2026-12-26, Claude:** People now make a sound when Leo comes near and they start to talk (`hello`, or `helloFamily` for Mum and Dad). `rules/talk.ts` remembers who he is near and gives a `greeted` event; the speech bubbles use its distance and are otherwise unchanged. Tested, but not listened to.
