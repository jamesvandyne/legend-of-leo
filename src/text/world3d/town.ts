// Maple Town and the rooms in its buildings.

import { text } from "../index";

export const townStrings = {
  sleep: { en: text`Sleep`, ja: text`ねる` },
  getUp: { en: text`Get up`, ja: text`起{お}きる` },
  rested: { en: text`Leo feels rested!`, ja: text`レオは元気{げんき}になった！` },
  nap: { en: text`Leo has a little nap.`, ja: text`レオはちょっとお昼{ひる}ね。` },
  pickUpBall: { en: text`Pick up the ball`, ja: text`ボールを持{も}つ` },
  throwBall: { en: text`Throw`, ja: text`投{な}げる` },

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

  // Signs
  leosHouse: { en: text`Leo’s House`, ja: text`レオの家{いえ}` },
  closed: { en: text`Closed`, ja: text`おやすみ` },
};
