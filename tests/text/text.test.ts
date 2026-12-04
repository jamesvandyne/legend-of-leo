import { describe, expect, it } from "vitest";
import { clockText, inline, lines, stacked, text, toHtml, toPlain, type Bilingual } from "../../src/text";
import { placeName, placeNames, regionStrings, regionText, strings } from "../../src/text/strings";
import { overworld, regions } from "../../src/world";

describe("text", () => {
  it("turns furigana markup into ruby", () => {
    expect(toHtml(text`新{あたら}しい部屋{へや}`)).toBe(
      "<ruby>新<rt>あたら</rt></ruby>しい<ruby>部屋<rt>へや</rt></ruby>",
    );
  });

  it("never adds furigana to inserted values", () => {
    const kanji = "日";
    expect(toHtml(text`「${kanji}」と読{よ}む`)).toBe("「日」と<ruby>読<rt>よ</rt></ruby>む");
    // Even right before markup, an inserted kanji is not part of the ruby base.
    expect(toHtml(text`${kanji}読{よ}`)).toBe("日<ruby>読<rt>よ</rt></ruby>");
  });

  it("escapes HTML in templates and values", () => {
    expect(toHtml(text`a<b ${"<i>&"}`)).toBe("a&lt;b &lt;i&gt;&amp;");
  });

  it("drops furigana for plain text", () => {
    expect(toPlain(text`「${"日"}」と読{よ}む`)).toBe("「日」と読む");
  });

  it("lays out English and Japanese inline or stacked", () => {
    const m = { en: text`Yum!`, ja: text`食{た}べた` };
    expect(inline(m)).toBe("Yum! / <ruby>食<rt>た</rt></ruby>べた");
    expect(inline(m, m)).toBe(`${inline(m)} ${inline(m)}`);
    expect(stacked(m)).toBe("Yum!<br><ruby>食<rt>た</rt></ruby>べた");
  });

  it("puts several messages one per line, each inline", () => {
    const yum = { en: text`Yum!`, ja: text`おいしい` };
    const clear = { en: text`Clear!`, ja: text`クリア` };
    expect(lines(yum)).toBe("Yum! / おいしい");
    expect(lines(yum, clear)).toBe("Yum! / おいしい<br>Clear! / クリア");
  });
});

// The HTML each string produced before the catalog existed, so moving
// strings into it changed nothing on screen.
describe("strings render as before", () => {
  const cases: [string, string, string][] = [
    ["title", inline(strings.title), "The Legend of Leo / レオのでんせつ"],
    ["modeKanji", inline(strings.modeKanji), "Kanji / <ruby>漢字<rt>かんじ</rt></ruby>"],
    ["modeMath", inline(strings.modeMath), "Math / <ruby>算数<rt>さんすう</rt></ruby>"],
    ["munch", inline(strings.munch), "Munch / <ruby>食<rt>た</rt></ruby>べる"],
    ["newRoom", inline(strings.newRoom), "New room / <ruby>新<rt>あたら</rt></ruby>しい<ruby>部屋<rt>へや</rt></ruby>"],
    [
      "help",
      stacked(strings.help),
      "Move: arrow keys or tap any square. Munch: space, or tap your own square.<br><ruby>動<rt>うご</rt></ruby>く：やじるしキーか、<ruby>行<rt>い</rt></ruby>きたいますをタップ。<ruby>食<rt>た</rt></ruby>べる：スペースか、<ruby>自分<rt>じぶん</rt></ruby>のますをタップ。",
    ],
    ["left", inline(strings.left), "Left / <ruby>残<rt>のこ</rt></ruby>り"],
    ["ready", inline(strings.ready), "Ready? / じゅんびはいい？"],
    ["yum", inline(strings.yum), "Yum! / おいしい！"],
    [
      "swordGlowing",
      inline(strings.swordGlowing),
      "Your sword is glowing! / <ruby>剣<rt>けん</rt></ruby>が<ruby>光<rt>ひか</rt></ruby>っているよ！",
    ],
    ["roomClear", inline(strings.roomClear), "Room clear! / クリア！"],
    [
      "caught + gameOver",
      inline(strings.caught, strings.gameOver),
      "A monster got you! / モンスターにつかまった！ Game over. / ゲームオーバー",
    ],
    [
      "swing",
      inline(strings.swing),
      "Swing! The monster is dizzy. / えいっ！モンスターは<ruby>目<rt>め</rt></ruby>を<ruby>回<rt>まわ</rt></ruby>しているよ。",
    ],
    [
      "pressNewRoom",
      inline(strings.pressNewRoom),
      "Press New room. / 「<ruby>新<rt>あたら</rt></ruby>しい<ruby>部屋<rt>へや</rt></ruby>」をおしてね。",
    ],
    [
      "kanjiRule",
      stacked(strings.kanjiRule("か")),
      "Munch every kanji read 「か」<br>「か」と<ruby>読<rt>よ</rt></ruby>む<ruby>漢字<rt>かんじ</rt></ruby>を<ruby>全部<rt>ぜんぶ</rt></ruby><ruby>食<rt>た</rt></ruby>べよう！",
    ],
    [
      "notRead",
      inline(strings.notRead("八", "こう")),
      "Oops! 八 is not read こう. / ざんねん！「八」は「こう」と<ruby>読<rt>よ</rt></ruby>まないよ。",
    ],
    [
      "multiplesRule",
      stacked(strings.multiplesRule(3)),
      "Munch the multiples of 3<br>3の<ruby>倍数<rt>ばいすう</rt></ruby>を<ruby>全部<rt>ぜんぶ</rt></ruby><ruby>食<rt>た</rt></ruby>べよう！",
    ],
    [
      "notMultiple",
      inline(strings.notMultiple("7", 3)),
      "Oops! 7 is not a multiple of 3. / ざんねん！7は 3の<ruby>倍数<rt>ばいすう</rt></ruby>ではないよ。",
    ],
    [
      "sumsRule",
      stacked(strings.sumsRule(9)),
      "Munch every sum that makes 9<br><ruby>答<rt>こた</rt></ruby>えが9になる<ruby>足<rt>た</rt></ruby>し<ruby>算<rt>ざん</rt></ruby>を<ruby>全部<rt>ぜんぶ</rt></ruby><ruby>食<rt>た</rt></ruby>べよう！",
    ],
    [
      "wrongSum + gameOver",
      inline(strings.wrongSum("2+5", 7, 9), strings.gameOver),
      "Oops! 2+5 = 7, not 9. / ざんねん！2+5は 7だよ。 Game over. / ゲームオーバー",
    ],
    ["forest name", inline(placeName("forest")), "The Forest / <ruby>森<rt>もり</rt></ruby>"],
    [
      "forest bossWaiting",
      inline(regionText("forest").bossWaiting),
      "You cleared every room in the forest! The boss is waiting on the map. / <ruby>森<rt>もり</rt></ruby>の<ruby>部屋<rt>へや</rt></ruby>を<ruby>全部<rt>ぜんぶ</rt></ruby>クリアしたよ！<ruby>地図<rt>ちず</rt></ruby>でボスがまっているよ。",
    ],
    [
      "forest bossComingSoon",
      inline(regionText("forest").bossComingSoon),
      "You cleared every room in the forest! The boss is coming soon. / <ruby>森<rt>もり</rt></ruby>の<ruby>部屋<rt>へや</rt></ruby>を<ruby>全部<rt>ぜんぶ</rt></ruby>クリアしたよ！ボスはもうすぐ。",
    ],
    [
      "forest bossDefeated",
      inline(regionText("forest").bossDefeated),
      "You beat the forest boss! / <ruby>森<rt>もり</rt></ruby>のボスをたおしたよ！",
    ],
    [
      "volcano bossWaiting",
      inline(regionText("volcano").bossWaiting),
      "You cleared every room in the volcano! The boss is waiting on the map. / <ruby>火山<rt>かざん</rt></ruby>の<ruby>部屋<rt>へや</rt></ruby>を<ruby>全部<rt>ぜんぶ</rt></ruby>クリアしたよ！<ruby>地図<rt>ちず</rt></ruby>でボスがまっているよ。",
    ],
    [
      "volcano bossComingSoon",
      inline(regionText("volcano").bossComingSoon),
      "You cleared every room in the volcano! The boss is coming soon. / <ruby>火山<rt>かざん</rt></ruby>の<ruby>部屋<rt>へや</rt></ruby>を<ruby>全部<rt>ぜんぶ</rt></ruby>クリアしたよ！ボスはもうすぐ。",
    ],
    [
      "volcano bossDefeated",
      inline(regionText("volcano").bossDefeated),
      "You beat the volcano boss! / <ruby>火山<rt>かざん</rt></ruby>のボスをたおしたよ！",
    ],
    [
      "volcano twistHint",
      inline(regionText("volcano").twistHint!),
      "Hot! A glowing answer will jump to another square. / あつい！<ruby>光<rt>ひか</rt></ruby>るこたえは、ほかのますにとぶよ。",
    ],
    [
      "ice twistHint",
      inline(regionText("ice").twistHint!),
      "Slippery! When you step off ice, you slide one more square. / つるつる！<ruby>氷<rt>こおり</rt></ruby>のますから<ruby>動<rt>うご</rt></ruby>くと、もう1ますすべるよ。",
    ],
    [
      "sea twistHint",
      inline(regionText("sea").twistHint!),
      "Splash! Dark blue squares are deep water: slow to walk out of. / ざぶん！こい<ruby>青<rt>あお</rt></ruby>のますはふかい<ruby>水<rt>みず</rt></ruby>。<ruby>出<rt>で</rt></ruby>るのがゆっくりになるよ。",
    ],
  ];
  it.each(cases)("%s", (_, actual, expected) => expect(actual).toBe(expected));
});

describe("string catalog", () => {
  const all: [string, Bilingual][] = [
    ...Object.entries(strings).map(([key, s]): [string, Bilingual] => [
      key,
      key === "placesOpened"
        ? strings.placesOpened([placeNames.volcano, placeNames.ice])
        : typeof s === "function"
          ? (s as (...a: unknown[]) => Bilingual)("日", 2, 3)
          : s,
    ]),
    ...Object.entries(placeNames).map(([id, s]): [string, Bilingual] => [`place ${id}`, s]),
    ...Object.entries(regionStrings).flatMap(([id, r]) =>
      Object.entries(r).map(([key, s]): [string, Bilingual] => [`${id}.${key}`, s]),
    ),
  ];

  it("has a name and text for every region in the world", () => {
    for (const r of regions) {
      expect(() => placeName(r.id)).not.toThrow();
      expect(() => regionText(r.id)).not.toThrow();
    }
    expect(() => placeName("nowhere")).toThrow();
    for (const r of regions) if (r.twist) expect(regionText(r.id).twistHint).toBeDefined();
    expect(() => regionText("nowhere")).toThrow();
  });

  it("names every place on the overworld", () => {
    for (const p of overworld) expect(() => placeName(p.id)).not.toThrow();
    expect(inline(placeName("volcano"))).toBe("The Volcano / <ruby>火山<rt>かざん</rt></ruby>");
  });

  it("names the places a boss win opened, keeping their furigana", () => {
    expect(inline(strings.placesOpened([placeName("volcano")]))).toBe(
      "A new place is open: The Volcano! / <ruby>新<rt>あたら</rt></ruby>しい<ruby>場所<rt>ばしょ</rt></ruby>に<ruby>行<rt>い</rt></ruby>けるようになったよ：<ruby>火山<rt>かざん</rt></ruby>！",
    );
    expect(inline(strings.placesOpened([placeName("volcano"), placeName("sea")]))).toBe(
      "New places are open: The Volcano, The Sea! / <ruby>新<rt>あたら</rt></ruby>しい<ruby>場所<rt>ばしょ</rt></ruby>に<ruby>行<rt>い</rt></ruby>けるようになったよ：<ruby>火山<rt>かざん</rt></ruby>、<ruby>海<rt>うみ</rt></ruby>！",
    );
  });

  it("announces a new heart container with the new total", () => {
    expect(inline(strings.heartGained(4))).toBe(
      "You got a heart container! Now you have 4 hearts. / ハートのうつわを<ruby>手<rt>て</rt></ruby>に<ruby>入<rt>い</rt></ruby>れた！ハートが4つになったよ。",
    );
  });

  it("tells about lantern pieces with the count", () => {
    expect(inline(strings.pieceGained(2, 4))).toBe(
      "You found a lantern piece! That's 2 of 4. / ランタンのかけらを<ruby>見<rt>み</rt></ruby>つけた！4こ<ruby>中<rt>ちゅう</rt></ruby>2こ<ruby>目<rt>め</rt></ruby>だよ。",
    );
    expect(inline(strings.lanternLabel(1, 4))).toBe(
      "Lantern pieces: 1 of 4 / ランタンのかけら：4こ<ruby>中<rt>ちゅう</rt></ruby>1こ",
    );
  });

  it.each(all)("%s has well-formed furigana markup", (_, s) => {
    for (const html of [toHtml(s.en), toHtml(s.ja)]) expect(html).not.toMatch(/[{}]/);
  });

  it.each(all)("%s keeps furigana out of the English", (_, s) => {
    expect(toHtml(s.en)).not.toContain("<ruby>");
  });
});

describe("clockText", () => {
  it("shows whole seconds as minutes and two-digit seconds", () => {
    expect([0, 9, 83, 600, 3725].map(clockText)).toEqual(["0:00", "0:09", "1:23", "10:00", "62:05"]);
  });
});
