# Word Bakery words

One file per school grade (`grade1.json`, …): a list of words, each made of
two kanji.

```json
{ "word": "花火", "reading": ["はな", "び"], "en": "fireworks" }
```

- `word`: two different kanji and no kana.
- `reading`: one part per kanji, in hiragana, so furigana sits over the right one.
- `en`: the meaning in English, as a noun ("a volcano", "fireworks"). The order says it with "please!".

## Rules

`tests/content/words.test.ts` checks every word:

- A word is in the file of the **higher** grade of its two kanji.
- Each part is a **taught** reading of its kanji (not `later` in the kanji
  data), or a kun reading without its okurigana (見 as み in 花見).
- These sound changes are allowed: voicing at the start of the second part
  (ひ → び, はな → ばな), the p-sound at the start of the second part
  (はつ → ぱつ), and small っ at the end of the first (がく → がっ).
- Every tray has only one right answer: no other pair of buns, in either
  order, can be read as the order by any reading, `later` ones included.

Words read as a whole (今日 きょう, 大人 おとな) are left out, as are words an
8–10 year old is unlikely to know. 山村, 左右 and 赤字 were left out of grade 1
as too hard for the age.

## Sources

- **JMdict** (the Electronic Dictionary Research and Development Group's
  Japanese–English dictionary), through jisho.org's search, on 2026-12-19:
  every grade 1 word's reading matches its JMdict entry, and its meaning
  follows the entry's English. Three were changed to fit it better: 青虫
  (a green caterpillar, JMdict "cabbageworm"), 花見 (looking at cherry
  blossoms) and 竹林 (a bamboo grove). Several words have other readings in
  JMdict (竹林 たけばやし, 早口 はやぐち, 大雨 たいう, 夕日 せきじつ, 水田 みずた);
  the game asks for the common one listed here.
- **JMdict**, the same way, on 2026-12-19, for grade 2's 36 words: every
  reading matches. Three meanings were changed to fit the dictionary: 兄弟
  (brothers and sisters), 外国 (a foreign country) and 親友 (a close friend).
  JMdict doesn't mark 人魚, 子馬, 竹馬, 春風, 雨雲 and 雪山 as common words,
  but they are familiar from children's stories and play.
- **JMdict**, the same way, on 2026-12-19, for grade 3's 38 words: every
  reading matches. Two meanings were changed to fit the dictionary: 虫歯 (a
  cavity) and 洋服 (Western-style clothes). JMdict doesn't mark 筆箱, 花畑
  and 大波 as common words, but children use all three.
- **JMdict**, the same way, on 2026-12-19, for grades 4 (35 words), 5 (33)
  and 6 (34): every reading matches. Six meanings were changed to fit the
  dictionary: 卒業 (graduation), 牧場 (a ranch), 銀河 (the Milky Way), 夢中
  (being absorbed in something), 鉄棒 (a horizontal bar) and 空腹 (an empty
  stomach). 笑顔, 布団 and 素敵 were left out: they use readings not taught
  in elementary school (笑 え, 団 とん, 素 す).

Add a word only after looking it up, and note here where.
