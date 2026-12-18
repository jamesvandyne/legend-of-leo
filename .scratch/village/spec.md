# The Village (村, むら) and the Kanji Book Dojo

> **Look changed later:** the Village is now an English village green and the dojo is the **Kanji School** (漢字の学校), option A of `medieval-options.html`. Where this file describes the torii gate, the dojo or the scroll, that look has been replaced; how everything works is unchanged.

> **Five buildings (2026-12-19):** to fit the Word Bakery and the Kanji Workshop, the user chose layout C of `five-buildings.html` (made by `five-buildings.gen.mjs`): the shop, school and mill move up the hill as a back row at 85% size, a stream comes down the hill on the right through the mill's wheel, and the bakery (left) and the workshop (right, on the stream's bank) stand in a front row either side of the rose arch, with the pond and the well between the rows. Built on 2026-12-19, with "Coming soon" cottages in the two front spots.

A calm hub on the world map, with no fighting and no quest progress. Its first building is the Kanji Book Dojo, where a child sees every grade's kanji and how well Leo knows each one.

Designed with the user on 2026-12-12, without knowing that `origin/main` already had a Kanji Book and Dojo (merged 2026-12-08). The user then chose to keep **the published book**, so:

- The Village is built as below, and its dojo opens the published book and its practice boards. The book's button on the world map is gone.
- "Tracking kanji" and the marks, tabs and card under "The Kanji Book Dojo" are **not used**. The published stars (found, known, mastered) take their place.
- "Celebrating mastery" works with the stars: a room announces kanji newly **found**, and a practice round announces kanji **mastered**.

The rest of this file is the original design. Not playtested.

## The Village

- On screen: **The Village**, 村 (むら).
- It's a new place on the world picture, at the bottom middle on the sand path between the forest and the sea. It's **open from the start**, and its button shows only the name (no stars, no lantern piece).
- Picking it swaps the whole map for the **village map**, a new flat SVG picture in the overworld's style:
  - The **Kanji Book Dojo** is in the middle as the biggest building.
  - Two buildings marked **"Coming soon"**, with plain signs and no names, stand to its left and right.
  - Leo stands at a torii gate at the bottom, as decoration (he doesn't walk).
  - Each building is a button, like the world map's places, so Tab and Enter work. A **World** button beside the heading goes back, as on a region's room path.
- The village's buildings are data, the way `overworld.json` describes places, so adding a building later is a data change.
- Music: the map music for now.
- The grade picker and Free play stay on the overworld.

## The Kanji Book Dojo

- It's a dojo-styled page (wood floor, scroll heading **漢字の本**) with a **Village** button back. There's no sensei character.
- All six grades have a tab each, and the book opens on the highest selected grade. Each grade is a grid of its kanji, with a **"12 / 80 mastered"** count at the top.
- Each kanji shows one of four marks: **Unseen**, **Seen**, **Learning** or **Mastered**. A mastered kanji can also look **rusty**.
- Tapping a kanji opens a **card** with the big kanji, its taught readings in hiragana and its ✓/✗ counts. An unseen kanji's card says "not met yet". Readings by grade (the Yokohama textbook) stay deferred.

## Tracking kanji

- Only kanji reading questions count. A **right munch** means Leo ate a kanji that has the asked reading, and it adds +1. A **wrong munch** means he ate a kanji that doesn't, and it adds −1. Math munches don't count.
- Right answers left on the board when a room ends don't count.
- **Every kind of play counts:** map rooms, boss waves, the Ink King and Free play.
- The levels:
  - **Unseen:** never munched.
  - **Seen:** munched, with a score (right − wrong) of 0 or less.
  - **Learning:** a score of 1–4.
  - **Mastered:** reached a score of 5. The threshold is a starting value to tune with kids.
- **Mastered never goes away**, though the counts keep going.
- **Rusty:** a mastered kanji whose most recent munch was wrong. One right munch polishes it.
- The save becomes progress **version 4**, with a `right` and `wrong` count, a mastered flag and a rusty flag for each kanji. Old saves load with an empty book.

## Celebrating mastery

- When a kanji becomes mastered during a room, the end panel adds a line such as "New kanji mastered: 森 林" with a chime. Nothing interrupts the room itself.
- The dojo pulses on the village map until the child enters the dojo.
- Inside, each newly mastered kanji glows once, and its grade tab shows a dot until that tab is opened.
- These "not seen yet" masteries are saved, so a reload doesn't lose them.

## Later, not in this build

- A sensei and a focused practice mode in the dojo.
- Leo walking between buildings.
- A village music tune.
- Names and contents for the "coming soon" buildings, such as a shop, an inn or a Training Ground for Free play.
- A "gold" level for a kanji munched right under each of its taught readings.
- Readings by grade (Yokohama textbook).

## Tickets

1. `issues/01-village-on-the-map.md`: the village place, the village map and an empty dojo page
2. `issues/02-track-kanji-munches.md`: count munches per kanji and save them (version 4)
3. `issues/03-kanji-book.md`: the book's tabs, grid, marks and card (blocked by 01, 02)
4. `issues/04-celebrate-mastery.md`: end panel line, dojo pulse, glow and tab dot (blocked by 02, 03)
