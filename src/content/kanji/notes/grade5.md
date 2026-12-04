# Grade 5 kanji data

`grade5.json` was built from the two sources in the README (2026-12-04).
The list and order of its 193 kanji follow the 学年別漢字配当表 in the
小学校学習指導要領 (平成29年告示) 別表:
https://www.mext.go.jp/component/a_menu/education/micro_detail/__icsFiles/afieldfile/2019/09/26/1413522_001.pdf
(printed page 44, PDF page 46; the table is an image, read by eye). The
grade column of the 割り振り表 marks exactly the same 193 kanji as grade 5.

For every kanji, the readings in the 常用漢字表 match the readings in the
割り振り表, and `later` holds exactly the readings assigned to 中学校 or
高等学校. Okurigana splits follow the 常用漢字表 examples (独り gives
ひと-り, 過ち gives あやま-ち, 肥やし gives こ-やし).

Checked by eye in the PDFs, because the text extraction misread them:

- 眼, 紀, 基, 寄 (割り振り表 page 7, at a column break): 眼 ガン 小,
  ゲン 高, まなこ 中; 紀 キ 小; 基 キ 小, もと 中, もとい 高; 寄 キ,
  よる, よせる all 小.
- 弁 (常用漢字表 lists 辨 瓣 辯 beside it): only reading ベン, 小.

Nothing was left uncertain, so no reading was moved to `later` beyond what
the 割り振り表 says.
