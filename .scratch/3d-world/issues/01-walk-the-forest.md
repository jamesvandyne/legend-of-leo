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

**Status:** ready-for-agent

Design: `../spec.md`

- [ ] Tests check the map (its start is free, every open square can be reached), walking into things, and jumping, with no DOM or three.js.
- [ ] Nothing 3D is made until the scene is first opened, and opening it five times doesn't use more and more memory.
- [ ] Keyboard and touch both work, touch without pointer events too.
- [ ] With WebGL off, the message shows and the rest of the game works.
- [ ] The build is still one file that opens from disk. Its size is written in this ticket's comments.
- [ ] New text is in `strings.ts` in English and Japanese, and the project notes (CLAUDE.md) are up to date.
