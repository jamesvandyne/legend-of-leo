# The Legend of Leo: world design

## World
- A picture overworld: pick a region, then follow its room path.
- The Forest comes first. After it, Volcano, Sea and Ice can be played in any order.
- Each of the four bosses gives one piece of a lantern. The final area, The Last Place, opens once all four are beaten: a fight with the Ink King (see `.scratch/final-boss/spec.md`).
- The Village is a calm place between the Forest and the Sea, open from the start, with the Kanji Book Dojo (see `.scratch/village/spec.md`). It has no rooms, stars or lantern piece.

## Every area
- 5 rooms (kanji, math, kanji, math, kanji), then a boss.
- Bosses take 4 sword hits for the first one fought, plus one for each boss already beaten (up to 7). Each hit puts up a new question. They have original art and their area's twist.
- Twists apply only in their own area, not in free play. Difficulty still comes from the grade picker.

## Hearts
- Each boss beaten adds a heart container (3 up to 7). They count everywhere, including replayed rooms and free play.
- Players who have already beaten the forest boss get that heart and lantern piece.

## Twists
### Volcano
- One uneaten square at a time, right or wrong, glows for about 4s, then swaps its answer with another uneaten square.
- This happens about every 8s and does no damage.
- Leo's square is never picked, either to burn or to swap with.
- The timings are starting values to tune with kids.

### Sea
- Deep water squares are clearly drawn.
- Leaving one takes Leo about twice as long. The monster is not affected.

### Ice
- Marked ice patches slide Leo one extra square when he steps off one (he can stand on ice to munch).
- He stops at the edge of the board. Sliding into the monster counts as contact (so a charged sword swings).
- The monster does not slide.

## First build
- The overworld, the Volcano (rooms, twist, boss, art, music), heart containers and lantern pieces.
- Sea and Ice showed as "coming soon", and were built after a playtest.
