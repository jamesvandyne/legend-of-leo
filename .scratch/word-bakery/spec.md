# The Word Bakery (ことばのパン屋, ことばのパンや)

Status: proposed on 2026-12-18, built on 2026-12-19 with grade 1 words, and grade 2 words added the same day. Not playtested.

A villager orders a word by its reading. Leo picks two kanji buns, in order, and bakes them into it. The game teaches readings of single kanji; this puts them into real words.

Mockup: `../village-buildings/options.html`, first column. Where it differs from this spec, the spec wins.

## Decided with the user

- It is one of three games to design for the Village's empty cottage, to help Leo study. The others are in `../kanji-workshop/` and `../number-mill/`.

Everything below is proposed, and the user has not confirmed it. The choices that most need an answer are under "To decide".

## The building

- On the village picture: a thatched shop with a brick chimney and smoke, loaves in the window, a round brick oven at its side and a loaf on its sign.
- Inside: a dark brick room (`data-area="bakery"`) with a stone oven. A **Village** button goes back, with focus on the bakery.
- Music: the map music, as in the school and the shop.
- Calm like the school: no monster, hearts, sword or clock.

## How a round goes

1. The bakery opens on its shelf: a tab for each grade that has words, that grade's words, a count ("12 / 32 baked") and a **Bake 5** button. Like the Kanji Book, it opens on the lowest selected grade, or on the nearest lower grade with words.
2. An order appears: the horse asks for the word by its reading, with the meaning in English ("はなび, Fireworks, please!").
3. Below are two places in the oven and a tray of **six buns**, each with one kanji: the two right ones and four others.
4. A tapped bun goes into the first empty place. Tapping a filled place puts the bun back.
5. When both places are full, it bakes by itself:
   - **Right:** the buns become one loaf with the word and its furigana. The next order comes after about 2s.
   - **Right buns, wrong order:** "Right buns! Swap them round." Both go back.
   - **Another word from the list** (火花 for 花火): the bubble names it with its reading and meaning, then both go back.
   - **Anything else:** "Not that word. Try other buns." Both go back.
6. After two wrong tries on an order, the first bun is placed for him and stays there.
7. After five orders, a panel lists the round's words with readings and meanings. Its buttons are Bake 5 (focused), Shelf and Village. It ignores input for 1s, like the other panels.

Orders come from one grade. Words not baked yet come first, then plain loaves, then golden ones, in random order within each group. A word is not repeated within a round.

## What is kept

- **Baked:** the word was made, with or without help. It sits on the shelf as a loaf.
- **Golden:** the word was made on the first try, on any visit. A golden loaf never turns back.
- A word not baked yet shows as an empty plate, without giving its kanji away.
- A grade whose words are all golden shows a seal, like the Kanji Book.
- Baking does **not** change the Kanji Book's stars or give kanji coins.
- Tapping a loaf shows its word, reading and meaning.

## The words

A new folder `src/content/words/`, with one `gradeN.json` per grade, picked up automatically like the kanji:

```json
{ "word": "花火", "reading": ["はな", "び"], "en": "fireworks" }
```

- **Two kanji and no kana**, and not the same kanji twice.
- A word's grade is the higher grade of its two kanji.
- `reading` has one part per kanji, so furigana sits over the right one.
- Each part must be a **taught** reading of its kanji (not `later`), or a kun reading without its okurigana (見 as み in 花見). These sound changes are allowed: voicing at the start of the second part (ひ → び, はな → ばな), the p-sound (はつ → ぱつ) and small っ at the end of the first (がく → がっ).
- Words read as a whole (今日 きょう, 大人 おとな) are left out.
- Words should be ones an 8–10 year old knows.
- Each word is checked in a dictionary for its reading and meaning, with sources in `src/content/words/README.md`.

### First candidates, grade 1

These 32 fit the rules above, checked by script against `grade1.json` on 2026-12-18. **They have not been checked in a dictionary.**

花火 はな・び, 火山 か・ざん, 青空 あお・ぞら, 森林 しん・りん, 大木 たい・ぼく, 花見 はな・み, 山村 さん・そん, 竹林 ちく・りん, 学校 がっ・こう, 先生 せん・せい, 学生 がく・せい, 入学 にゅう・がく, 早口 はや・くち, 左手 ひだり・て, 右手 みぎ・て, 左右 さ・ゆう, 王子 おう・じ, 女王 じょ・おう, 水田 すい・でん, 草花 くさ・ばな, 夕日 ゆう・ひ, 名人 めい・じん, 天気 てん・き, 空気 くう・き, 小石 こ・いし, 大雨 おお・あめ, 川上 かわ・かみ, 赤字 あか・じ, 青虫 あお・むし, 糸車 いと・ぐるま, 休日 きゅう・じつ, 手足 て・あし

火花 (ひばな, sparks) should be added too, for the message above. 山村, 左右 and 赤字 may be too hard for the age.

## Only one right answer

As in the rooms, a distractor must never also be correct.

- No other pair of buns on the tray, in either order, may be readable as the order. "Readable" uses **every** jōyō reading of each kanji, `later` ones included, with the same sound changes.
- In the 32 candidates, this rules out 0 to 6 of grade 1's other 78 kanji, so a tray can always be filled. For 王子, for example, 字 and 耳 are out.
- Distractors come from the same grade as the word.
- Where possible, one distractor makes another listed word with one of the right buns, so kids read both kanji.

## For the build

- **Pure, with tests:** word loading and checks and tray making in `src/content/words/`, and the round in `src/app/bakeryRound.ts`, with randomness passed in as elsewhere.
- **Data test:** every word follows the rules above and has only one right answer over many random trays.
- **Progress:** a new save version with `words: Record<string, "baked" | "golden">`. Older saves load with none.
- **Village:** a `bakery` kind in `BuildingKind` (`src/world/village.ts`), `village.json`, and `BUILDINGS` and `LABELS` in `villageView.ts`. `enterBuilding` and `showScene` in `main.ts` open it. `tests/world/village.test.ts` lists the buildings, so it changes too.
- **View:** `src/view/bakeryView.ts`, with text in `strings.ts`.
- **Sound:** `select` for a bun, `wrong` for a miss and a new `bake` cue for a loaf.
- **Keyboard:** every bun and oven place is a button. Focus must not be lost when a bun is used or a new order comes, so used buns get `aria-disabled`, not `disabled`.
- **Old iPads:** the mockup's oven uses `conic-gradient`, `inset` and `gap`, which iOS 12 lacks. Draw the oven as SVG and follow the `@supports` block in `styles.css`.
- Motion (baking, the shake after a miss) is off with reduced motion.

## Not in this build

- Words with okurigana (食べる), or of three or more kanji.
- Baking for coins.
- Other villagers as customers.

## To decide

1. **How many grades at first?** Grades 1 and 2 (30 and 36 words), as recommended. The rest once kids have tried it.
2. ~~**Where does it go?**~~ Decided on 2026-12-19: the front row, left of the rose arch, by the pond, in layout C of `../village/five-buildings.html`.
3. **Should golden loaves earn anything?** Built with no reward, as recommended. The Gear Shop's prices are set around mastered kanji.
