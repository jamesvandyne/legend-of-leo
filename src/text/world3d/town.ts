// Maple Town and the rooms in its buildings.

import { concat, text, type Bilingual } from "../index";

export const townStrings = {
  sleep: { en: text`Sleep`, ja: text`ねる` },
  getUp: { en: text`Get up`, ja: text`起{お}きる` },
  rested: { en: text`Leo feels rested!`, ja: text`レオは元気{げんき}になった！` },
  nap: { en: text`Leo has a little nap.`, ja: text`レオはちょっとお昼{ひる}ね。` },
  pickUpBall: { en: text`Pick up the ball`, ja: text`ボールを持{も}つ` },
  throwBall: { en: text`Throw`, ja: text`投{な}げる` },

  // The playground
  slide: { en: text`Slide`, ja: text`すべる` },
  ride: { en: text`Ride`, ja: text`乗{の}る` },
  getOff: { en: text`Get off`, ja: text`おりる` },

  // The Word Bakery
  bakeWords: { en: text`Bake words`, ja: text`ことばのパンを焼{や}く` },
  baker: { en: text`Hana the baker`, ja: text`パン屋{や}のハナさん` },
  bakerLines: [
    { en: text`Welcome to the Word Bakery!`, ja: text`ことばのパン屋{や}へようこそ！` },
    { en: text`Come to the counter to bake words.`, ja: text`カウンターでことばのパンを焼{や}こう。` },
    { en: text`Two kanji buns make one word!`, ja: text`漢字{かんじ}パンが2つで、ことばが1つできるよ！` },
    { en: text`Get it right first time for a golden loaf!`, ja: text`1回{かい}でできたら、金{きん}のパンになるよ！` },
  ],

  // The Kanji Workshop
  buildKanji: { en: text`Build kanji`, ja: text`漢字{かんじ}を作{つく}る` },
  woodworker: { en: text`Kumi the woodworker`, ja: text`木工{もっこう}のクミさん` },
  woodworkerLines: [
    { en: text`Welcome to the Kanji Workshop!`, ja: text`漢字{かんじ}の工作室{こうさくしつ}へようこそ！` },
    { en: text`Come to the workbench to build kanji.`, ja: text`作業台{さぎょうだい}で漢字{かんじ}を作{つく}ろう。` },
    { en: text`Fit the parts in writing order!`, ja: text`書{か}くじゅんに部品{ぶひん}をはめてね！` },
    { en: text`No wrong parts makes a kanji golden!`, ja: text`まちがえずに作{つく}ると、金{きん}の漢字{かんじ}になるよ！` },
    { en: text`The kanji you built last are on the shelf.`, ja: text`さいごに作{つく}った漢字{かんじ}は、たなの上{うえ}だよ。` },
  ],

  // The Kanji School
  openBook: { en: text`Open the Kanji Book`, ja: text`漢字{かんじ}ずかんをひらく` },
  teacher: { en: text`Teacher Mori`, ja: text`モリ先生{せんせい}` },
  teacherLines: [
    { en: text`Welcome to the Kanji School!`, ja: text`漢字{かんじ}の学校{がっこう}へようこそ！` },
    { en: text`The Kanji Book is on my desk.`, ja: text`漢字{かんじ}ずかんは、わたしのつくえの上{うえ}ですよ。` },
    { en: text`Munch every reading of a kanji!`, ja: text`漢字{かんじ}の読{よ}みをぜんぶ食{た}べましょう！` },
    { en: text`Come back another day to master it.`, ja: text`べつの日{ひ}にまた来{き}て、マスターしましょう。` },
  ],

  // The coffee shop, and Mum and Dad outside it
  mum: { en: text`Mum`, ja: text`ママ` },
  mumLines: [
    { en: text`Hi Leo! Having fun?`, ja: text`レオ！ 楽{たの}しんでる？` },
    { en: text`It’s such a lovely day today!`, ja: text`今日{きょう}はいい天気{てんき}ね！` },
    { en: text`Come home before dinner, okay?`, ja: text`ばんごはんまでに帰{かえ}ってきてね。` },
    { en: text`Want a cookie? They’re inside.`, ja: text`クッキー食{た}べる？ お店{みせ}の中{なか}にあるよ。` },
    { en: text`Tired? Have a nap in your bed.`, ja: text`つかれたら、ベッドでお昼{ひる}ねしてね。` },
  ],
  dad: { en: text`Dad`, ja: text`パパ` },
  dadLines: [
    { en: text`Hey buddy! Is your sword nice and shiny?`, ja: text`やあ、レオ！ けんはピカピカかな？` },
    { en: text`Watch out for slimes in the forest!`, ja: text`森{もり}ではスライムに気{き}をつけてね！` },
    { en: text`Have you been to the park yet?`, ja: text`公園{こうえん}にはもう行{い}った？` },
    { en: text`Try the Kanji Workshop!`, ja: text`漢字{かんじ}の工作室{こうさくしつ}に行{い}ってごらん！` },
    { en: text`This coffee is great. Not for kids, though!`, ja: text`このコーヒー、おいしいな。子{こ}どもにはまだ早{はや}いよ！` },
  ],
  barista: { en: text`The barista`, ja: text`お店{みせ}の人{ひと}` },
  baristaLines: [
    { en: text`Welcome to the coffee shop, Leo!`, ja: text`いらっしゃい、レオ！` },
    { en: text`Take a cookie from the case!`, ja: text`ケースのクッキーをどうぞ！` },
    { en: text`Biscotti are yummy dipped in milk!`, ja: text`ビスコッティは、ミルクにつけるとおいしいよ！` },
    { en: text`Listen to the coffee machine hiss!`, ja: text`コーヒーマシンがシューッていってるよ！` },
  ],
  takeCookie: { en: text`Take a cookie`, ja: text`クッキーを食{た}べる` },
  /** A snack just eaten, and whether it gave any of his hearts back. */
  ate: (snack: "cookie" | "biscotti", healed: boolean): Bilingual => {
    const yum =
      snack === "cookie"
        ? { en: text`Yum! A chocolate chip cookie!`, ja: text`おいしい！ チョコチップクッキーだ！` }
        : { en: text`Crunch! A biscotti!`, ja: text`カリッ！ ビスコッティだ！` };
    return healed ? { en: concat(yum.en, text` Leo feels better!`), ja: concat(yum.ja, text`元気{げんき}になった！`) } : yum;
  },

  // Signs
  cookies: { en: text`Cookies & Biscotti`, ja: text`クッキーとビスコッティ` },
  menu: { en: text`Menu`, ja: text`メニュー` },
  menuItems: [
    { en: text`Espresso`, ja: text`エスプレッソ` },
    { en: text`Latte`, ja: text`ラテ` },
    { en: text`Hot chocolate`, ja: text`ココア` },
    { en: text`Biscotti`, ja: text`ビスコッティ` },
    { en: text`Cookies`, ja: text`クッキー` },
  ],
  leosHouse: { en: text`Leo’s House`, ja: text`レオの家{いえ}` },
  closed: { en: text`Closed`, ja: text`おやすみ` },
};
