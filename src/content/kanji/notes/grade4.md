# Grade 4 kanji data

`grade4.json` was built from the two sources in `README.md` (2026-12-04).
The list and order of its 202 kanji follow the 学年別漢字配当表 in the
小学校学習指導要領 (平成29年告示) 別表:
https://www.mext.go.jp/component/a_menu/education/micro_detail/__icsFiles/afieldfile/2019/09/26/1413522_001.pdf
(pages 43–44; the table is an image, read by eye). This includes the 20
prefecture-name kanji added in 2017 (茨 媛 岡 潟 岐 熊 香 佐 埼 崎 滋 鹿 縄 井
沖 栃 奈 梨 阪 阜) and 賀 群 徳 富.

`on` and `kun` are every reading in the 常用漢字表 (all 202 kanji found).
`later` holds exactly the readings the 割り振り表 does not mark for 小学校.
For every kanji, the readings in the two sources match.

## Checks and corrections

- The 割り振り表 text parser used for grades 1–2 misreads one block on page
  7 (PDF page 8; rows 気, 岐, 希, 季, 寄, 願, 起, …). A stricter parser that
  splits the page by its header columns was written; it agrees with the old
  one everywhere else, and with every `later` in `grade1.json` and
  `grade2.json`. That page was then checked by image: 岐 キ is 中学校 (so in
  `later`); 希 キ, 季 キ, 願 ガン and 願 ねがう are 小学校.
- Spot-checked by image because they looked surprising: 阪 ハン is 中学校;
  香 コウ and キョウ are 中学校, か, かおり, かおる are 小学校.
- 初 そめる: the 常用漢字表 only gives nouns (書き初め, 出初め式), so the
  split is not shown. It is written そ-める, as the verb 初める is. It is in
  `later` either way.

## Uncertain

- Nothing left uncertain in the readings. 岐 has no taught reading at all
  (キ is 中学校), so it never appears in a grade 4 room; it can still be a
  wrong answer.
