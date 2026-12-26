# The Kanji Workshop (漢字の工作室, かんじのこうさくしつ)

Status: proposed on 2026-12-18, built on 2026-12-19 with grades 1 and 2, and grades 3 to 6 added the same day. Not playtested.

A plan shows a kanji's reading and empty gaps. Leo fits wooden parts into the gaps to build the kanji. It teaches how kanji are put together, which is a first step to writing them.

Mockup: `../village-buildings/options.html`, second column. Where it differs from this spec, the spec wins.

## Decided with the user

- It is one of three games to design for the Village's empty cottage, to help Leo study. The others are in `../word-bakery/` and `../number-mill/`.

- It has a building of its own, front right in the Village on the stream's bank (layout C of `../village/five-buildings.html`).

## The building

- On the village picture: a timber barn with a slate roof, its doors open on a bench with a 木 block, a hammer on its sign and logs at its side.
- Inside: a dark pegboard (`data-area="workshop"`), a blue plan and a wooden bench. A **Village** button goes back, with focus on the workshop.
- Music: the map music, as in the school and the shop.
- Calm like the school: no monster, hearts, sword or clock.

## How a round goes

1. The workshop opens on its shelf: the kanji that can be built from the selected grades, a count ("6 / 17 built") and a **Build 5** button. A kanji not built yet shows as a dashed outline.
2. A plan appears with the kanji's reading, its meaning in English, an example word where needed (see "The kanji") and a frame with two or three dashed gaps.
3. The bench holds **six parts**. A part stays on the bench when used, so 木 can go in three times for 森.
4. One gap is yellow. Gaps light up in **writing order**.
5. Leo taps the part that goes there:
   - **Right:** the part drops in and the next gap turns yellow.
   - **Wrong:** the part shakes and the bubble says "日 doesn't fit there. Try another part." Nothing is lost.
   - After two wrong tries on a gap, the right part glows.
6. When the last gap is filled, the parts become the real kanji with a hammer tap, and the bubble shows how it was made: "木 ＋ 木 ＋ 木 ＝ 森". The next plan comes after about 2s.
7. After five plans, a panel lists what was built. Its buttons are Build 5 (focused), Shelf and Village. It ignores input for 1s, like the other panels.

Kanji not built yet come first, then plain ones, then golden ones, in random order within each group. None is repeated within a round.

## What is kept

- **Built:** the kanji was made, with or without help.
- **Golden:** it was made with no wrong part, on any visit. It never turns back.
- Building does **not** change the Kanji Book's stars or give kanji coins.

## The kanji

Only kanji that split cleanly into **two or three parts a child can see** are used. This is about shape, not a kanji's history, and the game never says a split is its origin.

A new folder `src/content/parts/`, with one `gradeN.json` per grade, picked up automatically like the kanji:

```json
"休": { "layout": "side", "parts": ["亻", "木"], "reading": "やすむ", "en": "to rest" }
```

- `parts` are in writing order, and `layout` places them in the frame:

| Layout | Gaps | Examples |
|---|---|---|
| `side` | left, right | 休 = 亻 木, 明 = 日 月 |
| `stack` | top, bottom | 男 = 田 力, 音 = 立 日 |
| `tri` | top, bottom left, bottom right | 森 = 木 木 木 |
| `box` | around, inside | 国 = 囗 玉 |
| `gate` | around, inside (lower down) | 間 = 門 日 |

- `reading` must be a taught reading of the kanji, with okurigana written out.
- **Example word:** where another kanji in the game's data has the same reading, the entry needs a `word`, shown with a blank: 校 (こう) as 学□ (がっこう). A test checks this. Of the grade 1 kanji below it applies to 早, 村, 校, 町, 字, 名, 貝, 天, 花 and 森, since the check covers every grade (速 is also はやい).
- Sources for each split go in `src/content/parts/README.md`.

### First candidates

**Grade 1 has only about 17 of its 80 kanji:** 林 (木木), 森 (木木木), 休 (亻木), 男 (田力), 早 (日十), 草 (艹早), 村 (木寸), 校 (木交), 町 (田丁), 字 (宀子), 音 (立日), 名 (夕口), 見 (目儿), 貝 (目八), 百 (一白), 天 (一大), 花 (艹化).

The rest are mostly single shapes (山, 川, 犬) or have parts with no clean glyph (学, 青).

**Grade 2 suits it much better.** A first list: 明 (日月), 時 (日寺), 話 (言舌), 読 (言売), 計 (言十), 記 (言己), 海 (氵毎), 星 (日生), 晴 (日青), 雲 (雨云), 絵 (糸会), 細 (糸田), 岩 (山石), 秋 (禾火), 答 (竹合), 国 (囗玉), 回 (囗口), 思 (田心), 鳴 (口鳥), 姉 (女市).

These lists were made by eye, then checked one by one in cjkvi-ids: all 37 match (see `src/content/parts/README.md`).

## Parts

- Some parts are kanji the child knows, such as 木 or 日. Others are shapes used only inside kanji: 亻, 氵, 艹, 宀, 囗, 儿, 禾. A few are kanji from higher grades (寸, 交, 化). No part needs to be read, so this is fine.
- A part may change shape inside the kanji (木 gets narrow on the left). Parts are drawn as big as their gap allows (stretching them made 宀 unreadable), and the finished kanji is always the real glyph.
- **Check every part's glyph on an old iPad.** Any the system font lacks is drawn as SVG instead.

## Only one right answer

- Each gap accepts exactly one part.
- No other part on the bench may, put into any one gap with the rest right, make a different kanji in the data with the plan's reading.
- Parts that look nearly the same as the right one (日 and 目, 土 and 士) are not put on the same bench in grade 1. In higher grades they are good distractors.
- The other parts come from kanji up to the same grade.

## For the build

- **Pure, with tests:** part loading and checks and bench making in `src/content/parts/`, and the round in `src/app/workshopRound.ts`, with randomness passed in as elsewhere.
- **Data test:** each kanji is in that grade's data, its reading is taught, its number of parts fits its layout, and its bench has only one right answer over many random tries.
- **Progress:** a new save version with `built: Record<string, "built" | "golden">`. Older saves load with none.
- **Village:** a `workshop` kind in `BuildingKind` (`src/world/village.ts`), `village.json`, and `BUILDINGS` and `LABELS` in `villageView.ts`. `enterBuilding` and `showScene` in `main.ts` open it. `tests/world/village.test.ts` lists the buildings, so it changes too.
- **View:** `src/view/workshopView.ts`, with text in `strings.ts`.
- **Sound:** `select` for a part that fits, `wrong` for one that doesn't and a new `hammer` cue for a finished kanji.
- **Keyboard:** every part is a button, and focus stays on the bench from gap to gap. The yellow gap is announced ("Gap 2 of 3, bottom left").
- **Not by colour alone:** the current gap also has a thicker, solid border.
- **Old iPads:** no `inset` or flex `gap` without the fallbacks in `styles.css`.
- Motion (the drop, the shake, the hammer tap) is off with reduced motion.

## Not in this build

- Writing strokes. If a Writing School is built later, this could be its warm-up.
- Names of the parts (にんべん, さんずい), though they would suit grades 3 and up.
- Kanji with more than three parts, or wrapped shapes such as 近 and 店.

## Decided while building

1. **Which grades at first?** 1 and 2, with 17 and 20 kanji. A child with only grade 1 selected sees just those 17. With no selected grade that has kanji (grade 3 only, say), it uses every grade up to the highest selected.
2. **Is it worth a building of its own?** Yes: the user asked for it to be built.
