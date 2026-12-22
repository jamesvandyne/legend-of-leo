# The 3D World

Status: proposed on 2026-12-23. Tickets are in `issues/`. Nothing is built.

Leo walks around in a 3D world seen from above: a forest and a desert with monsters and bosses, a small town, and a big city. The Village's learning games are inside its buildings.

Prototype: `prototype.html` (open it in a browser; it needs the network for three.js and fonts). It was built with the user and his son in a chat, one request at a time. **It is the reference for how things look and feel, not for how the code is laid out**: it is one 3,900-line file with no tests, English-only text and its own copy of the kanji data and games. Where it differs from this spec, the spec wins.

## Decided with the user

These came from the user or his son while the prototype was made:

- Leo looks about 9. Sophie, his grey schnoodle, looks more schnauzer than poodle and follows him everywhere.
- The forest has fewer monsters before its boss (10). Losing to a boss starts again at the boss, with the other monsters still beaten.
- **Dokka**, the forest's boss and the desert's cobra are the son's own drawings. Keep their looks.
- Leo has a shield, thrown rocks aim themselves, and an arrow points to the last monsters.
- Music is calm with no monster near, turns to a separate battle theme when one is, and the cobra has its own. It took several tries: earlier versions were too calm, too scary, or blended too much.
- Running into a cactus costs half a heart.
- The cobra bites, and a right answer to a math question blocks the bite.
- Leo and Sophie can ride the playground's slide, swings, seesaw and merry-go-round, and the camels.

## Assumed, to check with the user

The tickets are written for these. Each says what would change.

1. **The 3D world sits beside the picture world.** It opens from its own button on the world screen. Regions, stars, lantern, Ink King and free play stay as they are. If it should replace the picture world one day, that is a new spec.
2. **It gives nothing towards the map.** Its bosses give no lantern piece or heart container, so best times and stars stay fair. Leo has 3 hearts there.
3. **The learning games are the same ones, with the same save.** A loaf baked in the 3D town is baked in the Village too.
4. **Names.** "King Slime" is a well-known monster in another company's games, and "Pong" is Atari's trademark, and this project uses only original names. The tickets use **Slime King** and **Paddle Ball** until the artist picks. Every name is in `strings.ts`, so a change is one line.
5. **Leo's parents are "Mum" and "Dad".** This repo and the live game are public, so their real names were taken out of the prototype here.
6. **Leo wears this game's starting gear** (blue hooded cloak, rust tunic), so he is the same boy in both worlds. The prototype has him in a blue tunic and red scarf.
7. **Gems have no use yet** and are not saved. Toy Shop tickets are saved, but there is nothing to spend them on.

## How it fits the project

- **Same page, own scene.** It is one more scene in `main.ts`, so a building can open the existing bakery, workshop, mill or book screen, and leaving goes back to the town.
- **three.js, pinned at 0.128.** It is the project's first runtime dependency. Later versions dropped WebGL 1, which is all an iOS 12 iPad has. A trial import took `dist/index.html` from 268 KB to 863 KB (84 KB to 231 KB gzipped), most of it three.js. Nothing 3D is built until the scene is first opened.
- **Rules apart from drawing**, as in `src/game`:
  - `src/world3d/rules/`: maps, walking, monsters, bosses, rides and mini-games. No DOM and no three.js; time and randomness are passed in, and they return events. Tested.
  - `src/world3d/view/`: the three.js scene, models and camera. Reads the state and plays the events.
- **Text** is in `strings.ts`, in English and Japanese with furigana. The prototype's outdoor text is English only, so most of it needs writing.
- **Sound** goes through `src/sound`: effects are cues, tunes are tracks, and the two toggles work.
- **Saves** are fields in `src/world/progress.ts` with a version bump each. The prototype's `leo3d-*` keys are not used. What was earned in the chat's artifact is saved under another site and can't be carried over.
- **Old iPads:** Safari 12 has no pointer events, so touch controls need `touchstart`/`touchmove`/`touchend` too.
- **Reduced motion** turns off sway, camera drift and screen fades.

## Known gaps in the prototype

Don't assume these work because the code is there:

- No boss fight was ever played from start to finish in a test.
- Not checked: the cactus really taking half a heart, a wrong or late answer to the cobra taking a heart, and Whack-a-Slime's result at the end of a round.
- It was only tested on a slow software renderer. Speed on a real iPad is unknown.
- `updateScorpKing` and the rest of the Scorpion King were replaced by the cobra and are dead code. Don't port them.

## Tickets

| | Ticket | Blocked by |
|---|---|---|
| 01 | Walk around the forest | |
| 02 | Fight slimes and thornlings | 01 |
| 03 | Rocks, shield, bushes and the pond | 02 |
| 04 | Dokka and the Slime King | 03 |
| 05 | Sophie comes along | 01 |
| 06 | Music and sound | 02 |
| 07 | Maple Town and Leo's house | 01 |
| 08 | The learning games in town | 07 |
| 09 | The town park | 05, 07 |
| 10 | The coffee shop | 07 |
| 11 | The Toy Shop's games | 03, 07 |
| 12 | Skyline City and the Grand Hotel | 07 |
| 13 | The arcade and Paddle Ball | 12 |
| 14 | The claw machine | 13 |
| 15 | Air hockey | 13 |
| 16 | The desert and its camels | 05, 07 |
| 17 | Desert monsters and the cobra | 04, 06, 16 |
| 18 | Math games in the desert | 08, 16 |
| 19 | Try it on a real iPad | 01 |

The first playable version worth showing is 01 to 06. Ticket 19 can start as soon as 01 is in, and should: if an old iPad can't draw the forest, it changes the rest.

## Not planned

- Leo's Gear Shop outfits in 3D (40 pieces to model).
- A counter to spend tickets and gems.
- The Volcano, the Sea and the Ice Mountain in 3D.
- A subway in the city.
