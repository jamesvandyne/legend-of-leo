# The Number Mill (数の水車小屋, かずのすいしゃごや)

Status: chosen on 2026-12-18 to be built first. Tickets are in `issues/`. Built on 2026-12-18. Not playtested.

A water wheel stands for one set of facts, such as the 6 times table. Each right answer lights a paddle, and a wheel with every paddle lit is finished. It gives math a calm place to practise, as the Kanji School does for kanji.

Mockup: `../village-buildings/options.html`, third column. Where it differs from this spec, the spec wins.

## Decided with the user

- It is one of three games to design for the Village's empty cottage, to help Leo study. The others are in `../word-bakery/` and `../kanji-workshop/`.
- It is **the first of the three to be built**, so it takes the right cottage.

Everything below is proposed, and the user has not confirmed it. The tickets follow the recommendations under "To decide".

## The building

- On the village picture: a stone mill with a thatched roof, a slowly turning water wheel at its side, a stream, and × on its sign.
- Inside: a deep green-blue room (`data-area="mill"`) with the wheel above the water. A **Village** button goes back, with focus on the mill.
- Music: the map music, as in the school and the shop.
- Calm like the school: no monster, hearts, sword or clock. Speed is never measured.

## The wheels

The mill opens on a page of wheels, for every grade up to the highest one selected. They match the math rooms, so nothing is asked before the rooms teach it.

| From grade | Wheels | A question | Paddles |
|---|---|---|---|
| 1 | Making 5, 6, 7, 8, 9 and 10 | `3 + ? = 8` | one fewer than the total (4 to 9) |
| 2 | The times tables of 2 to 9 | `6 × 7 = ?` | 9 (× 1 to × 9) |
| 4 | Dividing by 2 to 9 | `42 ÷ 6 = ?` | 9 (answers 1 to 9) |

That is 6 wheels in grade 1, 14 from grade 2 and 22 from grade 4. Grade 3 adds none, because its rooms use the same times tables.

A wheel with fewer paddles spaces them evenly. The wheels page shows each one as not started, finished or golden.

## How a wheel goes

1. The wheel turns to bring a paddle to the top. The paddles are asked in random order, and the wheel always turns the same way.
2. The question shows below, with **four sacks** of grain carrying one right answer and three wrong ones.
3. Leo taps a sack:
   - **Right:** the paddle lights and shows its answer, and the wheel turns to the next after about 1.5s.
   - **Wrong:** the sack shakes and the bubble says what it really is: "48 is 6 × 8. Try again!" The other sacks stay. Nothing is lost.
4. A fact missed the first time **comes back once** after the others, before the wheel can finish. Its paddle stays dark until then, and lights that time even after another miss.
5. When every paddle is lit, the wheel spins once and a panel lists the facts, with the missed ones marked. Its buttons are Next wheel (focused), Spin again and Wheels. It ignores input for 1s, like the other panels.

**Next wheel** is the first one not finished, then the first one not golden (another before the one just finished), then any other at random.

Leaving a wheel part-way keeps its lit paddles until the page is closed (not saved), like the Ink King's phases.

## Count the grain

A button beside the question covers the wheel with a picture of the question in grains, so a child who doesn't know the fact can work it out. The button then says "Back to the wheel".

- **Times:** 6 × 7 is **seven rows of six**. In Japanese schools the first number is the size of each group.
- **Sums:** `3 + ? = 8` is three grains and five empty spaces.
- **Division:** `42 ÷ 6` is 42 grains, ringed in sixes.

Using it costs nothing, even for a golden wheel.

## What is kept

- **Finished:** every paddle was lit.
- **Golden:** finished with every first answer right, in one run. It never turns back.
- All of a kind's wheels golden (sums, times or division) shows a seal, like the Kanji Book.
- It does **not** give stars or kanji coins.

## Wrong answers

The four sacks always differ, and only one is right. Wrong ones stay within what the grade is taught:

- **Times:** other answers from the same table, nearest facts first (for 6 × 7: 36, 48, 30).
- **Sums:** other numbers from 1 to one below the total. Making 5 has exactly four such numbers, so it just fits.
- **Division:** other numbers from 1 to 9, nearest first.
- What a wrong sack is called: a times answer by its own fact ("48 is 6 × 8"), a sum by what it makes ("3 + 4 is 7"), a division by what it goes with ("6 × 8 is 48, not 42").

## For the build

- **No new data.** The wheels are worked out from the numbers above.
- **Pure, with tests:** the wheels, their facts and sacks in `src/content/mill.ts`, and the round in `src/app/millRound.ts`, with randomness passed in as elsewhere. The existing math rooms ask the other way round (munch every `4×6` that makes 24), so their `question` code can't be reused, but the grade each kind starts from should come from one place (`KINDS` in `kinds/math.ts`).
- **Tests:** each wheel has the right facts for its grade, four different sacks with only one right, a missed fact comes back once, and only a run with no misses is golden.
- **Progress:** a new save version with `wheels: Record<string, "finished" | "golden">`, keyed like `x6`, `+8` and `/6`. Older saves load with none.
- **Village:** a `mill` kind in `BuildingKind` (`src/world/village.ts`), `village.json`, and `BUILDINGS` and `LABELS` in `villageView.ts`. `enterBuilding` and `showScene` in `main.ts` open it. `tests/world/village.test.ts` lists the buildings, so it changes too.
- **View:** `src/view/millView.ts`, with text in `strings.ts`. The hub says "6のだん / 6 times".
- **Sound:** `yum` for a right sack, `wrong` for a miss and a new `splash` cue for a finished wheel.
- **Keyboard:** each sack is a button, and focus goes to the first sack of each new question. The wheel is a picture with a text label ("3 of 9 paddles lit").
- **Not by colour alone:** a lit paddle shows the answer and a dark one shows the question's number with its sign (`42÷`), so it can't be taken for an answer.
- **Old iPads:** turn the wheel with an SVG `transform` and a CSS transition, and test it there. No `inset` or flex `gap` without the fallbacks in `styles.css`.
- With reduced motion, the wheel jumps to the next paddle, and the one on the village picture stands still.

## Not in this build

- Subtraction wheels, and grade 2's carrying sums.
- The times table of 1, which the rooms also leave out.
- Mixed wheels, or typing the answer.

## To decide

1. **Division from grade 4?** It follows the game's math rooms, though schools in Japan start division in grade 3. Recommended: keep it the same as the rooms, and change both together if at all.
2. **Should a golden wheel earn anything?** Recommended: no. The Gear Shop's prices are set around mastered kanji.
