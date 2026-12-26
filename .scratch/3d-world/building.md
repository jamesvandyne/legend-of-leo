# Building the 3D world

How its parts fit together, for whoever builds the next ticket. The design is in `spec.md`.

## Where things go

- **Rules** (`src/world3d/rules/`) are pure: no DOM, no three.js, no `Date.now()` or `Math.random()`. A part of the game is one file with a `Step`: it takes the world, what the player asks for, the seconds, `emit` and `rng`, and gives back the next world. `index.ts` plays the steps in order. New state goes in `World3dState` (`types.ts`) as one field for each part, and `createWorld3d` sets it up. State is never changed in place.
- **Events** say what just happened. The view, the words on screen and the sounds all follow events, so rules never call them.
- **Drawing** (`src/world3d/view/`) follows the state. Something that is in every place (Leo, Sophie, monsters) is a `Layer`, listed in `scene.ts`. A place's own look is a `PlaceView` in `view/places/`. `make.ts` has the shared helpers, and `nature.ts` has trees, grass and water.
- **Text** goes in `src/text/world3d/`, with a file for each area, gathered in `index.ts`. Japanese kanji have furigana. The places test checks all of it.
- **Saved** things go in `fun3d` in `src/world/progress.ts`, which has every field the tickets need. Don't raise the version again.

## Places

A place has a map, ways out, stations, and people. List it in `rules/places/index.ts` and `view/places/index.ts`. `tests/world3d/places.test.ts` then checks it. An exit must lead somewhere that is listed and has a way back.

- **Rooms** use `room()` and `drawRoom()`. They are 12 squares wide. The prototype's rooms start at (25, 19), so take 25 from its x and 19 from its z.
- **Streets** use `view/buildings.ts` (houses, shop signs, `drawSign`) and `view/streets.ts` (ground, lamps, benches, tables). `wayInto` in `rules/buildings.ts` makes a house's front door a way in.
- **Many small shapes** go in one `createPile()`, which makes a single mesh of them.
- **Stations** are what Leo uses with grab: `Use` in `types.ts` says what each one does. The hint shows by itself.
- **People** stand on a "solid" square and say a line when he comes near.

What has hold of Leo sets `leo.busy`: walking stops, and whoever set it moves him and lets him go. The rest of the rules leave him alone while it is set.

A camel is different: he steers it, so it sets `leo.mount` instead, and walking, fighting and travelling go on as usual.

## Monsters

- **A place's monsters are data:** `foes` on the `Place` says how many of each kind, how far from Leo they start, and which boss comes last. `rocks` says how many small rocks lie about.
- **A new kind** goes in `FoeKind`, in `rules/foes/kinds.ts` with its numbers and `play`, and in `view/foes/index.ts` with its look and `view/bursts.ts` with its colours. All kinds share the same fields (`mood`, `left`, `heading`...), and walking, bumping, blocking, being hit and drops are done for them.
- **A boss** is a kind with `boss: true` and a name in `messages.ts`. The health bar, arriving, dropping things, and starting over after a loss come with it. While its mood is "enter" nothing can hit it.
- **A question that stops everything** is `state.bite` (`rules/bite.ts`). While it is set, only `stepBite` is played. The chosen grades are in `state.player`, set each time the world is opened.
- **Battles** are `state.battle` (`rules/battle.ts`), and work the same way: while one is on, only `stepBattle` is played. A place has them if it has `wild`, and `WILD_FOES` has each monster's hits and weak spot. The rules never move Leo: `view/arena.ts` draws him on a stage instead, which is a place nothing leads to (`rules/places/arenas.ts`).
- **For others:** `nearestFoe(world, spot)` and `bossOf(world)`. What is in a place now is `state.here`; other places he has been to wait in `state.away`.
- **`place.map` can change** when a bush is cut, so read it from the state each time. `drawBushes` draws every place's bushes.
- **Something else to carry** goes in `Carry` in `rules/carry.ts`, with its look in `view/carried.ts`. Put it in `here.loose` for Leo to pick up.
- **A button over the picture** hands an `Input` to `press`, as "Try again" does in `view/status.ts`.

## Games that cover the world

A station with `{ type: "open", screen }` opens one of the game's screens through `openFrom3d` in `main.ts`. While `from3d` is on, that screen's way out goes back to the 3D world, and its button says so.

## Looking at it

On the dev server, `window.world3d` helps. Open the 3D world, then:

```js
world3d.hold()                       // stop the clock
world3d.go("home", 3, 5)             // stand somewhere
world3d.battle("slime")               // start a battle (in the forest or desert)
world3d.run(2, { x: 1, swing: true }) // play 2 seconds, and give back the events
world3d.state                        // look at the state
world3d.set((s) => ({ ...s, leo: { ...s.leo, halves: 1 } }))
```

It isn't in the built game.
