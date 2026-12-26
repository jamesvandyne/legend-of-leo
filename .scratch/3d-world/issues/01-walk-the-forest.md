# 01: Walk around the forest

**What to build:** A **3D World** button on the world screen opens a 3D forest seen from above. Leo walks around it and can jump. There are no monsters yet.

This is the thin first slice: it settles the dependency, the scene and the split between rules and drawing that every later ticket uses.

**The forest:** grass, a path, trees, bushes, rocks, flowers, and a pond he can't enter yet. The camera follows him. Behind a tree he shows as a gold outline.

**Controls:** arrow keys or WASD to walk, K, X or Shift to jump. Touch screens get a stick and a jump button.

**Leaving:** the Quit button goes back to the world screen, with focus on the 3D World button. The scene stops drawing while it is hidden, and game time stops with the tab, like the rest of the game.

**No WebGL:** a message says the 3D world can't run on this device, with a button back. The rest of the game is not affected.

**Dependency:** `three` and `@types/three`, both pinned at exactly 0.128.0, in their own commit. See the spec for why.

**Where to look:** In the prototype: `genForest`, `buildTerrain`, `buildSmall` and `move` for the map, the `/* Leo */` section for his model, and `render` for the camera. In the game: `showScene` in `src/main.ts` for scenes, and `src/app/clock.ts` for time. He wears this game's starting gear, not the prototype's clothes: see `src/view/leo.ts`.

**Blocked by:** None (can start immediately)

**Status:** done

Design: `../spec.md`

- [x] Tests check the map (its start is free, every open square can be reached), walking into things, and jumping, with no DOM or three.js.
- [x] Nothing 3D is made until the scene is first opened, and opening it five times doesn't use more and more memory.
- [x] Keyboard and touch both work, touch without pointer events too.
- [x] With WebGL off, the message shows and the rest of the game works.
- [x] The build is still one file that opens from disk. Its size is written in this ticket's comments.
- [x] New text is in `strings.ts` in English and Japanese, and the project notes (CLAUDE.md) are up to date.

## Comments

**2026-12-23, Claude:** Built.

- **Size:** `dist/index.html` went from 268 KB to 802 KB (84 KB to 218 KB gzipped).
- **The map** is generated like the prototype's, from the same seed. Clearings with no way in are filled with trees, so every open square can be reached.
- **The button** is beside the World heading. Below the grade picker it was off the bottom of a 760px high window.
- **Touch** uses touch events only, since iOS 12 has no pointer events and every touch screen has these.
- **Checked in Chromium** with a software renderer: walking, jumping, the outline behind trees, a 375px touch screen with two fingers, no WebGL, and reduced motion. Opening it five times made no new buffers, textures or programs, and nothing is drawn while it is closed.
- **Not checked:** Safari, a real iPad, or how smooth it is on real graphics. That is ticket 19. Leo is about 60 small meshes, each drawn again for his outline and shadow, so joining them up is the first thing to try if an old iPad is slow.

**2026-12-27, Claude:** The button moved to the title page at the user's request, as "Start in 3D" beside Start. Quit goes back to the title page, and the world screen has a Title button in its old place.
