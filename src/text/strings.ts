// Every player-facing string, in English and Japanese. Japanese uses
// simple kanji with furigana (漢字{かんじ}); harder words stay in kana.

import type { GearKind, LookId } from "../world/gear";
import { concat, text, type Bilingual, type Text } from "./index";

export const strings = {
  // Page
  title: { en: text`The Legend of Leo`, ja: text`レオのでんせつ` },
  modeKanji: { en: text`Kanji`, ja: text`漢字{かんじ}` },
  modeMath: { en: text`Math`, ja: text`算数{さんすう}` },
  munch: { en: text`Munch`, ja: text`食{た}べる` },
  help: {
    en: text`Move: arrow keys or tap any square. Munch: space, or tap your own square.`,
    ja: text`動{うご}く：やじるしキーか、行{い}きたいますをタップ。食{た}べる：スペースか、自分{じぶん}のますをタップ。`,
  },
  left: { en: text`Left`, ja: text`残{のこ}り` },
  grades: { en: text`Grades`, ja: text`学年{がくねん}` },
  grade: (grade: number) => ({ en: text`Grade ${grade}`, ja: text`${grade}年生{ねんせい}` }),
  comingSoon: { en: text`coming soon`, ja: text`もうすぐ` },
  /** Said of a grade the Ink King has been beaten with. */
  inkKingBeaten: { en: text`Ink King beaten`, ja: text`墨{すみ}の王{おう}をたおした` },
  soundEffects: { en: text`Sound`, ja: text`音{おと}` },
  music: { en: text`Music`, ja: text`音楽{おんがく}` },

  // The 3D world
  world3d: { en: text`3D World`, ja: text`3Dの世界{せかい}` },
  jump: { en: text`Jump`, ja: text`ジャンプ` },
  swing3d: { en: text`Swing`, ja: text`けん` },
  grab3d: { en: text`Grab`, ja: text`つかむ` },
  shield3d: { en: text`Shield`, ja: text`たて` },
  help3d: {
    en: text`Walk: arrow keys, or drag on the left. Jump: K. Swing: space. Grab or use: E. Shield: hold F.`,
    ja: text`歩{ある}く：やじるしキーか、左{ひだり}がわをなぞる。ジャンプ：K。けん：スペース。つかむ・使{つか}う：E。たて：Fをおしつづける。`,
  },
  no3d: {
    en: text`Sorry, the 3D world can’t run on this device.`,
    ja: text`ごめんね。3Dの世界{せかい}は、このきかいではうごかないよ。`,
  },

  // Title page
  tagline: {
    en: text`Munch the right answers. Run from the monster!`,
    ja: text`正{ただ}しいこたえを食{た}べよう。モンスターからにげろ！`,
  },
  start: { en: text`Start`, ja: text`スタート` },
  start3d: { en: text`Start in 3D`, ja: text`3Dでスタート` },
  titlePage: { en: text`Title`, ja: text`タイトル` },
  pressStart: { en: text`Press space or tap Start.`, ja: text`スペースか「スタート」をおしてね。` },

  // World map
  world: { en: text`World`, ja: text`世界{せかい}` },
  pickPlace: { en: text`Pick a place to explore.`, ja: text`行{い}きたい場所{ばしょ}をえらんでね。` },
  pickRoom: { en: text`Pick a room to explore.`, ja: text`部屋{へや}をえらんでね。` },
  map: { en: text`Map`, ja: text`地図{ちず}` },
  freePlay: { en: text`Free play`, ja: text`じゆうにあそぶ` },
  quit: { en: text`Quit`, ja: text`やめる` },
  pause: { en: text`Pause`, ja: text`ポーズ` },
  paused: { en: text`Paused`, ja: text`ポーズ中{ちゅう}` },
  resume: { en: text`Resume`, ja: text`つづける` },
  room: (n: number) => ({ en: text`Room ${n}`, ja: text`部屋{へや}${n}` }),
  boss: { en: text`Boss`, ja: text`ボス` },
  cleared: { en: text`cleared`, ja: text`クリア` },
  locked: { en: text`locked`, ja: text`まだ入{はい}れないよ` },
  newRoomOpen: {
    en: text`A new room is open on the map!`,
    ja: text`地図{ちず}に新{あたら}しい部屋{へや}が出{で}たよ！`,
  },
  bossIntro: {
    en: text`Boss! Munch 3 in a row, then hit it!`,
    ja: text`ボスだ！3つつづけて食{た}べて、たたこう！`,
  },
  inkKingIntro: {
    en: text`The Ink King! Munch 3 in a row, then hit him!`,
    ja: text`墨{すみ}の王{おう}だ！3つつづけて食{た}べて、たたこう！`,
  },
  inkKingDefeated: { en: text`You beat the Ink King!`, ja: text`墨{すみ}の王{おう}をたおしたよ！` },
  /** The title of the win panel after beating the Ink King, over the ending. */
  youDidIt: { en: text`You did it!`, ja: text`やったね！` },
  /** What the ending shows, for screen readers. */
  inkEnding: {
    en: text`The ink washes away. Under it is a tiny, shy blot. It made the mess because it couldn't read, so Leo teaches it.`,
    ja: text`すみがながれおちると、小{ちい}さなはずかしがりやのしみがいたよ。字{じ}が読{よ}めなくて、よごしてしまったんだ。レオが読{よ}み方{かた}をおしえてあげるよ。`,
  },
  skip: { en: text`Skip`, ja: text`とばす` },
  bossHit: (hpLeft: number) => ({
    en: text`Hit! ${hpLeft} more!`,
    ja: text`えいっ！あと${hpLeft}回{かい}！`,
  }),
  heartGained: (hearts: number) => ({
    en: text`You got a heart container! Now you have ${hearts} hearts.`,
    ja: text`ハートのうつわを手{て}に入{い}れた！ハートが${hearts}つになったよ。`,
  }),
  pieceGained: (pieces: number, total: number) => ({
    en: text`You found a lantern piece! That's ${pieces} of ${total}.`,
    ja: text`ランタンのかけらを見{み}つけた！${total}こ中{ちゅう}${pieces}こ目{め}だよ。`,
  }),
  lanternLabel: (pieces: number, total: number) => ({
    en: text`Lantern pieces: ${pieces} of ${total}`,
    ja: text`ランタンのかけら：${total}こ中{ちゅう}${pieces}こ`,
  }),
  /** Beating a boss opened these places, by name. */
  placesOpened: (names: readonly Bilingual[]) => {
    const list = (parts: readonly Text[], comma: Text) => concat(...parts.flatMap((p, i) => (i ? [comma, p] : [p])));
    return {
      en: concat(
        names.length === 1 ? text`A new place is open: ` : text`New places are open: `,
        list(names.map((n) => n.en), text`, `),
        text`!`,
      ),
      ja: concat(
        text`新{あたら}しい場所{ばしょ}に行{い}けるようになったよ：`,
        list(names.map((n) => n.ja), text`、`),
        text`！`,
      ),
    };
  },
  newWave: {
    en: text`New answers!`,
    ja: text`新{あたら}しいこたえ！`,
  },

  // The village
  village: { en: text`Village`, ja: text`村{むら}` },
  pickBuilding: { en: text`Pick a building to visit.`, ja: text`行{い}きたいたてものをえらんでね。` },
  school: { en: text`Kanji School`, ja: text`漢字{かんじ}の学校{がっこう}` },
  /** The sign on a building not built yet. */
  buildingSoon: { en: text`Coming soon`, ja: text`もうすぐ` },

  // The gear shop, in the village
  shop: { en: text`Gear Shop`, ja: text`そうびの店{みせ}` },
  hat: { en: text`Hats`, ja: text`ぼうし` },
  clothes: { en: text`Clothes`, ja: text`服{ふく}` },
  sword: { en: text`Swords`, ja: text`けん` },
  shield: { en: text`Shields`, ja: text`たて` },
  coins: (n: number) => ({ en: text`Kanji coins: ${n}`, ja: text`漢字{かんじ}コイン：${n}まい` }),
  /** How to get coins, under the number of them. */
  coinHelp: {
    en: text`Master a kanji at the school to get a coin.`,
    ja: text`学校{がっこう}で漢字{かんじ}をマスターすると、コインが1まいもらえるよ。`,
  },
  price: (n: number) => ({ en: text`${n} coins`, ja: text`コイン${n}まい` }),
  /** On a piece Leo owns, and the one he is using. */
  owned: { en: text`Yours`, ja: text`もってる` },
  inUse: { en: text`Using`, ja: text`いまこれ` },
  tradeFor: (n: number) => ({ en: text`Trade ${n} coins`, ja: text`コイン${n}まいとこうかん` }),
  coinsShort: (n: number) => ({
    en: text`Master ${n} more kanji to get it.`,
    ja: text`あと${n}字{じ}マスターすると、もらえるよ。`,
  }),
  tradeDone: { en: text`It’s yours! Will Leo use it?`, ja: text`もらったよ！レオがつかう？` },
  useIt: { en: text`Use it`, ja: text`つかう` },
  using: { en: text`Leo is using it`, ja: text`つかっているよ` },
  /** On the practice panel, after mastering kanji. */
  coinsEarned: (n: number) => ({
    en: text`Kanji coins for the Gear Shop: +${n}`,
    ja: text`そうびの店{みせ}のコイン：＋${n}まい`,
  }),

  // The Word Bakery, in the village
  bakery: { en: text`Word Bakery`, ja: text`ことばのパン屋{や}` },
  /** Back to the shelf of loaves. */
  shelf: { en: text`Shelf`, ja: text`たな` },
  bakeFive: { en: text`Bake 5`, ja: text`5こやく` },
  bakedCount: (baked: number, total: number) => ({ en: text`${baked} / ${total} baked`, ja: text`${baked} / ${total}こ やけた` }),
  tapLoaf: { en: text`Tap a loaf to see its word.`, ja: text`パンをタップすると、ことばが見{み}られるよ。` },
  /** How a loaf on the shelf stands. */
  loafNew: { en: text`Not baked yet`, ja: text`まだやいていない` },
  loafBaked: { en: text`Baked`, ja: text`やけた` },
  loafGolden: { en: text`Golden`, ja: text`金{きん}` },
  bakerySeal: (grade: number) => ({
    en: text`Every grade ${grade} loaf is golden!`,
    ja: text`${grade}年生{ねんせい}のパンが全部{ぜんぶ}金{きん}になったよ！`,
  }),
  /** The order: the word's reading, and what it means in English. */
  order: (reading: string, meaning: string) => ({
    en: text`${String(meaning).replace(/^./, (c) => c.toUpperCase())}, please!`,
    ja: text`「${reading}」をください！`,
  }),
  orderOf: (n: number, total: number) => ({ en: text`Order ${n} of ${total}`, ja: text`ちゅうもん ${n} / ${total}` }),
  pickBuns: { en: text`Pick two buns to make the word.`, ja: text`パンを2つえらんで、ことばを作{つく}ろう。` },
  firstBun: { en: text`First bun`, ja: text`1つめのパン` },
  secondBun: { en: text`Second bun`, ja: text`2つめのパン` },
  freshLoaf: { en: text`Fresh from the oven!`, ja: text`やきたてだよ！` },
  swapBuns: { en: text`Right buns! Swap them round.`, ja: text`パンはあってるよ！じゅんばんをかえてみよう。` },
  otherWord: (word: string, reading: string, meaning: string, swapped: boolean) => ({
    en: swapped
      ? text`${word} (${reading}) is ${meaning}. Swap them round!`
      : text`${word} (${reading}) is ${meaning}. Try other buns.`,
    ja: swapped
      ? text`それは「${word}」（${reading}）だよ。じゅんばんをかえてみよう。`
      : text`それは「${word}」（${reading}）だよ。ほかのパンをえらぼう。`,
  }),
  notThatWord: { en: text`Not that word. Try other buns.`, ja: text`そのことばじゃないよ。ほかのパンをえらぼう。` },
  /** After two misses, the first bun is placed for him. */
  firstBunHelp: { en: text`Here’s the first bun. Which one comes next?`, ja: text`1つめのパンをおいたよ。つぎはどれ？` },
  /** The panel after a round. */
  ordersDone: { en: text`Every order baked!`, ja: text`ちゅうもんが全部{ぜんぶ}やけた！` },
  everyLoafFirstTry: { en: text`Every loaf right first try!`, ja: text`全部{ぜんぶ}一回{いっかい}でできたよ！` },
  goldenHow: { en: text`Bake a word right first try to make it golden.`, ja: text`一回{いっかい}でできると、金{きん}のパンになるよ。` },
  todaysOrders: { en: text`Today’s orders`, ja: text`きょうのちゅうもん` },

  // The Kanji Workshop, in the village
  workshop: { en: text`Kanji Workshop`, ja: text`漢字{かんじ}の工作室{こうさくしつ}` },
  buildFive: { en: text`Build 5`, ja: text`5つ作{つく}る` },
  builtCount: (built: number, total: number) => ({ en: text`${built} / ${total} built`, ja: text`${built} / ${total}こ できた` }),
  tapKanji: { en: text`Tap a kanji to see how it is made.`, ja: text`漢字{かんじ}をタップすると、作{つく}り方{かた}が見{み}られるよ。` },
  /** How a kanji on the shelf stands. */
  kanjiNew: { en: text`Not built yet`, ja: text`まだ作{つく}っていない` },
  kanjiBuilt: { en: text`Built`, ja: text`できた` },
  kanjiGolden: { en: text`Golden`, ja: text`金{きん}` },
  planOf: (n: number, total: number) => ({ en: text`Plan ${n} of ${total}`, ja: text`せっけい図{ず} ${n} / ${total}` }),
  whichPart: { en: text`Which part fits the yellow gap?`, ja: text`きいろのところに入{はい}るのは？` },
  /** For screen readers: which gap is yellow. */
  gapOf: (n: number, total: number) => ({ en: text`Gap ${n} of ${total}:`, ja: text`${total}つのうち${n}つめ：` }),
  notThere: (part: string) => ({
    en: text`${part} doesn’t fit there. Try another part.`,
    ja: text`${part}はそこに入{はい}らないよ。ほかのパーツをえらぼう。`,
  }),
  glowHelp: { en: text`Try the glowing part.`, ja: text`ひかっているパーツをえらんでみよう。` },
  youBuiltIt: { en: text`You built it!`, ja: text`できた！` },
  /** The panel after a round. */
  kanjiDone: { en: text`Every kanji built!`, ja: text`全部{ぜんぶ}作{つく}れた！` },
  noWrongParts: { en: text`No wrong parts!`, ja: text`まちがえずに全部{ぜんぶ}作{つく}れたよ！` },
  goldenBuildHow: { en: text`Build a kanji with no wrong part to make it golden.`, ja: text`まちがえずに作{つく}ると、金{きん}になるよ。` },
  todaysKanji: { en: text`Today’s kanji`, ja: text`きょうの漢字{かんじ}` },
  /** Where a gap is in a kanji's frame. */
  gapLeft: { en: text`left`, ja: text`左{ひだり}` },
  gapRight: { en: text`right`, ja: text`右{みぎ}` },
  gapTop: { en: text`top`, ja: text`上{うえ}` },
  gapBottom: { en: text`bottom`, ja: text`下{した}` },
  gapBottomLeft: { en: text`bottom left`, ja: text`左下{ひだりした}` },
  gapBottomRight: { en: text`bottom right`, ja: text`右下{みぎした}` },
  gapAround: { en: text`around`, ja: text`まわり` },
  gapInside: { en: text`inside`, ja: text`中{なか}` },

  // The Number Mill, in the village
  mill: { en: text`Number Mill`, ja: text`数{かず}の水車小屋{すいしゃごや}` },
  pickWheel: { en: text`Pick a wheel to turn.`, ja: text`回{まわ}したい水車{すいしゃ}をえらんでね。` },
  /** Back to the page of wheels. */
  wheels: { en: text`Wheels`, ja: text`水車{すいしゃ}をえらぶ` },
  sumWheels: { en: text`Adding`, ja: text`足{た}し算{ざん}` },
  timesWheels: { en: text`Times tables`, ja: text`九九{くく}` },
  divisionWheels: { en: text`Dividing`, ja: text`割{わ}り算{ざん}` },
  sumWheel: (total: number) => ({ en: text`Making ${total}`, ja: text`${total}を作{つく}る` }),
  timesWheel: (table: number) => ({ en: text`${table} times`, ja: text`${table}のだん` }),
  divisionWheel: (by: number) => ({ en: text`Divide by ${by}`, ja: text`${by}で割{わ}る` }),
  /** How far a wheel has got, on the page of wheels. */
  wheelNew: { en: text`Not yet`, ja: text`まだ` },
  wheelFinished: { en: text`Finished`, ja: text`できた` },
  wheelGolden: { en: text`Golden`, ja: text`金{きん}` },
  /** The seals for a kind whose wheels are all golden. */
  sumSeal: { en: text`Every adding wheel is golden!`, ja: text`足{た}し算{ざん}の水車{すいしゃ}が全部{ぜんぶ}金{きん}になったよ！` },
  timesSeal: { en: text`Every times table is golden!`, ja: text`九九{くく}の水車{すいしゃ}が全部{ぜんぶ}金{きん}になったよ！` },
  divisionSeal: { en: text`Every dividing wheel is golden!`, ja: text`割{わ}り算{ざん}の水車{すいしゃ}が全部{ぜんぶ}金{きん}になったよ！` },
  /** What the wheel shows, for screen readers. */
  paddlesLit: (lit: number, total: number) => ({
    en: text`${lit} of ${total} paddles lit`,
    ja: text`水車{すいしゃ}の羽根{はね}が${total}まい中{ちゅう}${lit}まいついているよ`,
  }),
  pickSack: { en: text`Tap the sack with the answer.`, ja: text`答{こた}えのふくろをえらぼう。` },
  rightSack: { en: text`Right! The paddle lights up.`, ja: text`せいかい！羽根{はね}がついたよ。` },
  /** The right sack was found, but not first time. */
  backLater: { en: text`That’s it! This one will come back later.`, ja: text`それだよ！あとでもう一回{いっかい}出{で}るよ。` },
  missedTimes: (multiplication: string, product: number) => ({
    en: text`${product} is ${multiplication}. Try again!`,
    ja: text`${product}は ${multiplication}だよ。もう一回{いっかい}！`,
  }),
  missedSum: (sum: string, total: number) => ({
    en: text`${sum} is ${total}. Try again!`,
    ja: text`${sum}は ${total}だよ。もう一回{いっかい}！`,
  }),
  missedDivision: (multiplication: string, product: number, asked: number) => ({
    en: text`${multiplication} is ${product}, not ${asked}. Try again!`,
    ja: text`${multiplication}は ${product}で、${asked}ではないよ。もう一回{いっかい}！`,
  }),
  countGrain: { en: text`Count the grain`, ja: text`つぶを数{かぞ}える` },
  backToWheel: { en: text`Back to the wheel`, ja: text`水車{すいしゃ}にもどる` },
  grainRows: (rows: number, each: number) => ({
    en: text`${rows} ${rows === 1 ? "row" : "rows"} of ${each}`,
    ja: text`${each}この列{れつ}が${rows}つ`,
  }),
  grainSpaces: (full: number, total: number) => ({
    en: text`${full} ${full === 1 ? "grain" : "grains"}. How many more make ${total}?`,
    ja: text`つぶが${full}こ。あといくつで${total}になる？`,
  }),
  grainRings: (grains: number, each: number) => ({
    en: text`${grains} grains in rings of ${each}`,
    ja: text`${grains}つぶを${each}こずつかこんだよ`,
  }),
  wheelDone: { en: text`Wheel finished!`, ja: text`水車{すいしゃ}ができた！` },
  wheelDoneGolden: { en: text`A golden wheel!`, ja: text`金{きん}の水車{すいしゃ}だ！` },
  everyFirstRight: { en: text`Every first answer was right!`, ja: text`全部{ぜんぶ}一回{いっかい}でせいかい！` },
  /** After a finished wheel that isn't golden, and one that was already. */
  howToGolden: {
    en: text`Get every first answer right to make it golden.`,
    ja: text`全部{ぜんぶ}一回{いっかい}でせいかいすると、金{きん}になるよ。`,
  },
  stillGolden: { en: text`This wheel is still golden.`, ja: text`この水車{すいしゃ}は金{きん}のままだよ。` },
  nextWheel: { en: text`Next wheel`, ja: text`次{つぎ}の水車{すいしゃ}` },
  spinAgain: { en: text`Spin again`, ja: text`もう一回{いっかい}まわす` },

  // Messages
  ready: { en: text`Ready?`, ja: text`じゅんびはいい？` },
  roomClear: { en: text`Room clear!`, ja: text`クリア！` },
  caught: { en: text`A monster got you!`, ja: text`モンスターにつかまった！` },
  gameOver: { en: text`Game over.`, ja: text`ゲームオーバー` },

  // The panel when a room ends
  ohNo: { en: text`Oh no!`, ja: text`ざんねん！` },
  nextRoom: { en: text`Next room`, ja: text`次{つぎ}の部屋{へや}` },
  toBoss: { en: text`On to the boss`, ja: text`ボスへ` },
  playAgain: { en: text`Play again`, ja: text`もう一回{いっかい}` },
  tryAgain: { en: text`Try again`, ja: text`もう一回{いっかい}` },
  newBest: { en: text`New best!`, ja: text`新記録{しんきろく}！` },
  time: { en: text`Time`, ja: text`タイム` },
  // The answers table on the end panel
  yourAnswers: { en: text`Your answers`, ja: text`こたえ` },
  right: { en: text`right`, ja: text`せいかい` },
  wrong: { en: text`wrong`, ja: text`まちがい` },
  notMunched: { en: text`not munched`, ja: text`食{た}べていない` },
  bestTime: { en: text`Best`, ja: text`ベスト` },
  starsLabel: (stars: number) => ({ en: text`${stars} of 3 stars`, ja: text`ほし3こ中{ちゅう}${stars}こ` }),
  regionStars: (earned: number, total: number) => ({
    en: text`${earned} of ${total} stars`,
    ja: text`ほし${total}こ中{ちゅう}${earned}こ`,
  }),

  // The Kanji Book and its practice, in the Kanji School
  kanjiBook: { en: text`Kanji Book`, ja: text`漢字{かんじ}ずかん` },
  practiceTen: { en: text`Practice 10`, ja: text`10こ れんしゅう` },
  practiceOne: (kanji: string) => ({ en: text`Practice ${kanji}`, ja: text`「${kanji}」をれんしゅう` }),
  backToBook: { en: text`Back to the book`, ja: text`ずかんにもどる` },
  bookStars: (earned: number, total: number) => ({
    en: text`${earned} of ${total} stars`,
    ja: text`ほし${total}こ中{ちゅう}${earned}こ`,
  }),
  mastered: (done: number, total: number) => ({
    en: text`${done} of ${total} mastered`,
    ja: text`${total}字{じ}中{ちゅう}${done}字{じ}マスター`,
  }),
  gradeSeal: (grade: number) => ({
    en: text`Grade ${grade} mastered!`,
    ja: text`${grade}年生{ねんせい}の漢字{かんじ}をマスター！`,
  }),
  foundIt: { en: text`Found it: munch it right once`, ja: text`見{み}つけた：1回{かい}正{ただ}しく食{た}べる` },
  knowIt: { en: text`Know it: one reading right at the school`, ja: text`わかった：学校{がっこう}で読{よ}み方{かた}を1つ当{あ}てる` },
  masterIt: {
    en: text`Mastered: every reading right on a later day`,
    ja: text`マスター：べつの日{ひ}に読{よ}み方{かた}を全部{ぜんぶ}当{あ}てる`,
  },
  dojoRule: (kanji: string) => ({
    en: text`Munch the readings of 「${kanji}」`,
    ja: text`「${kanji}」の読{よ}み方{かた}を食{た}べよう！`,
  }),
  notReadingOf: (kanji: string, reading: string) => ({
    en: text`Oops! ${kanji} is not read ${reading}.`,
    ja: text`ざんねん！「${kanji}」は「${reading}」と読{よ}まないよ。`,
  }),
  dojoCount: (n: number, total: number) => ({ en: text`Kanji ${n} of ${total}`, ja: text`${total}こ中{ちゅう}${n}こ目{め}` }),
  dojoDone: { en: text`Practice done!`, ja: text`れんしゅうおわり！` },
  newStars: (stars: number) => ({ en: text`New stars: ${stars}`, ja: text`新{あたら}しいほし：${stars}こ` }),
  /** On the end panel: the kanji the room put in the book. */
  newInBook: (kanji: string) => ({
    en: text`New in the Kanji Book: ${kanji}`,
    ja: text`漢字{かんじ}ずかんに入{はい}ったよ：${kanji}`,
  }),
  newMastered: (kanji: string) => ({
    en: text`New kanji mastered: ${kanji}`,
    ja: text`新{あたら}しくマスターした漢字{かんじ}：${kanji}`,
  }),
  /** Said of the school and a grade's tab while they have new kanji to show. */
  bookNews: { en: text`new kanji`, ja: text`新{あたら}しい漢字{かんじ}があるよ` },
  comeBack: {
    en: text`Come back another day for more stars.`,
    ja: text`べつの日{ひ}にまた来{く}ると、ほしがもらえるよ。`,
  },

  // Kanji reading rooms
  kanjiRule: (reading: string) => ({
    en: text`Munch every kanji read 「${reading}」`,
    ja: text`「${reading}」と読{よ}む漢字{かんじ}を全部{ぜんぶ}食{た}べよう！`,
  }),
  notRead: (kanji: string, reading: string) => ({
    en: text`Oops! ${kanji} is not read ${reading}.`,
    ja: text`ざんねん！「${kanji}」は「${reading}」と読{よ}まないよ。`,
  }),

  // Multiples rooms
  multiplesRule: (n: number) => ({
    en: text`Munch the multiples of ${n}`,
    ja: text`${n}の倍数{ばいすう}を全部{ぜんぶ}食{た}べよう！`,
  }),
  notMultiple: (answer: string, n: number) => ({
    en: text`Oops! ${answer} is not a multiple of ${n}.`,
    ja: text`ざんねん！${answer}は ${n}の倍数{ばいすう}ではないよ。`,
  }),

  // Sums rooms
  sumsRule: (total: number) => ({
    en: text`Munch every sum that makes ${total}`,
    ja: text`答{こた}えが${total}になる足{た}し算{ざん}を全部{ぜんぶ}食{た}べよう！`,
  }),
  wrongSum: (sum: string, actual: number, total: number) => ({
    en: text`Oops! ${sum} = ${actual}, not ${total}.`,
    ja: text`ざんねん！${sum}は ${actual}だよ。`,
  }),

  // Subtraction rooms
  subtractionRule: (total: number) => ({
    en: text`Munch every subtraction that makes ${total}`,
    ja: text`答{こた}えが${total}になる引{ひ}き算{ざん}を全部{ぜんぶ}食{た}べよう！`,
  }),
  wrongDifference: (difference: string, actual: number, total: number) => ({
    en: text`Oops! ${difference} = ${actual}, not ${total}.`,
    ja: text`ざんねん！${difference}は ${actual}だよ。`,
  }),

  // Multiplication rooms
  timesRule: (total: number) => ({
    en: text`Munch every multiplication that makes ${total}`,
    ja: text`答{こた}えが${total}になるかけ算{ざん}を全部{ぜんぶ}食{た}べよう！`,
  }),
  wrongProduct: (multiplication: string, actual: number, total: number) => ({
    en: text`Oops! ${multiplication} = ${actual}, not ${total}.`,
    ja: text`ざんねん！${multiplication}は ${actual}だよ。`,
  }),

  // Division rooms
  divisionRule: (total: number) => ({
    en: text`Munch every division that makes ${total}`,
    ja: text`答{こた}えが${total}になる割{わ}り算{ざん}を全部{ぜんぶ}食{た}べよう！`,
  }),
  wrongQuotient: (division: string, actual: number, total: number) => ({
    en: text`Oops! ${division} = ${actual}, not ${total}.`,
    ja: text`ざんねん！${division}は ${actual}だよ。`,
  }),
} satisfies Record<string, Bilingual | ((...args: never[]) => Bilingual)>;

/** Keys of the strings that take no parameters, for use from HTML. */
export type StaticStringKey = {
  [K in keyof typeof strings]: (typeof strings)[K] extends Bilingual ? K : never;
}[keyof typeof strings];

/** Each place's name, by place id (a region's place shares its id). */
export const placeNames: Readonly<Record<string, Bilingual>> = {
  forest: { en: text`The Forest`, ja: text`森{もり}` },
  volcano: { en: text`The Volcano`, ja: text`火山{かざん}` },
  sea: { en: text`The Sea`, ja: text`海{うみ}` },
  ice: { en: text`The Ice Mountain`, ja: text`氷{こおり}の山{やま}` },
  final: { en: text`The Last Place`, ja: text`さいごの場所{ばしょ}` },
  village: { en: text`The Village`, ja: text`村{むら}` },
};

/** Each piece of gear's name, by look and kind. */
export const gearNames: Readonly<Record<LookId, Readonly<Record<GearKind, Bilingual>>>> = {
  plain: {
    hat: { en: text`No hat`, ja: text`ぼうしなし` },
    clothes: { en: text`Blue cloak`, ja: text`青{あお}いマント` },
    sword: { en: text`First sword`, ja: text`はじめのけん` },
    shield: { en: text`Round shield`, ja: text`丸{まる}いたて` },
  },
  acorn: {
    hat: { en: text`Acorn cap`, ja: text`どんぐりのぼうし` },
    clothes: { en: text`Autumn-leaf cape`, ja: text`おちばのマント` },
    sword: { en: text`Leaf blade`, ja: text`はっぱのけん` },
    shield: { en: text`Acorn shield`, ja: text`どんぐりのたて` },
  },
  knight: {
    hat: { en: text`Plumed helmet`, ja: text`赤{あか}い羽{はね}のかぶと` },
    clothes: { en: text`Steel armour`, ja: text`はがねのよろい` },
    sword: { en: text`Broadsword`, ja: text`大{おお}きなけん` },
    shield: { en: text`Castle shield`, ja: text`おしろのたて` },
  },
  ninja: {
    hat: { en: text`Night hood`, ja: text`夜{よる}のずきん` },
    clothes: { en: text`Ninja suit`, ja: text`にんじゃの服{ふく}` },
    sword: { en: text`Shadow blade`, ja: text`かげのけん` },
    shield: { en: text`Throwing-star shield`, ja: text`しゅりけんのたて` },
  },
  captain: {
    hat: { en: text`Captain’s hat`, ja: text`せんちょうのぼうし` },
    clothes: { en: text`Captain’s coat`, ja: text`せんちょうのコート` },
    sword: { en: text`Cutlass`, ja: text`海{うみ}のけん` },
    shield: { en: text`Ship’s-wheel shield`, ja: text`船{ふね}のかじのたて` },
  },
  snow: {
    hat: { en: text`Fur hood`, ja: text`ふわふわのフード` },
    clothes: { en: text`Snow coat`, ja: text`雪{ゆき}のコート` },
    sword: { en: text`Icicle sword`, ja: text`つららのけん` },
    shield: { en: text`Snowflake shield`, ja: text`雪{ゆき}のけっしょうのたて` },
  },
  dragon: {
    hat: { en: text`Dragon hood`, ja: text`ドラゴンのフード` },
    clothes: { en: text`Dragon suit`, ja: text`ドラゴンの服{ふく}` },
    sword: { en: text`Ember sword`, ja: text`ほのおのけん` },
    shield: { en: text`Dragon-scale shield`, ja: text`うろこのたて` },
  },
  samurai: {
    hat: { en: text`Moon helmet`, ja: text`三日月{みかづき}のかぶと` },
    clothes: { en: text`Red armour`, ja: text`赤{あか}いよろい` },
    sword: { en: text`Katana`, ja: text`かたな` },
    shield: { en: text`Plum-blossom shield`, ja: text`うめの花{はな}のたて` },
  },
  wizard: {
    hat: { en: text`Star circlet`, ja: text`星{ほし}のかんむり` },
    clothes: { en: text`Starry cape`, ja: text`星{ほし}のマント` },
    sword: { en: text`Comet sword`, ja: text`ほうきぼしのけん` },
    shield: { en: text`Moon shield`, ja: text`月{つき}のたて` },
  },
  brush: {
    hat: { en: text`Headband`, ja: text`はちまき` },
    clothes: { en: text`White haori`, ja: text`白{しろ}いはおり` },
    sword: { en: text`Giant brush`, ja: text`大{おお}きなふで` },
    shield: { en: text`Red-seal shield`, ja: text`はんこのたて` },
  },
  lion: {
    hat: { en: text`Lion mane`, ja: text`ライオンのたてがみ` },
    clothes: { en: text`Royal cape`, ja: text`王{おう}さまのマント` },
    sword: { en: text`Sunrise sword`, ja: text`朝日{あさひ}のけん` },
    shield: { en: text`Lion shield`, ja: text`ライオンのたて` },
  },
};

/** A place's name. Every place on the overworld must have one. */
export function placeName(placeId: string): Bilingual {
  const name = placeNames[placeId];
  if (!name) throw new Error(`No name for place "${placeId}"`);
  return name;
}

/** Text that differs by region: what is said about its boss. */
export interface RegionText {
  /** Every room is cleared and the boss is open on the map. */
  bossWaiting: Bilingual;
  /** Every room is cleared but the boss is not built yet. */
  bossComingSoon: Bilingual;
  bossDefeated: Bilingual;
  /** Every room is cleared and the boss was already beaten. */
  roomsCleared: Bilingual;
  /** Explains the region's twist when one of its rooms starts. Regions with a
   *  twist need one. */
  twistHint?: Bilingual;
}

/** Each region's text, by region id. */
export const regionStrings: Readonly<Record<string, RegionText>> = {
  forest: {
    bossWaiting: {
      en: text`You cleared every room in the forest! The boss is waiting on the map.`,
      ja: text`森{もり}の部屋{へや}を全部{ぜんぶ}クリアしたよ！地図{ちず}でボスがまっているよ。`,
    },
    bossComingSoon: {
      en: text`You cleared every room in the forest! The boss is coming soon.`,
      ja: text`森{もり}の部屋{へや}を全部{ぜんぶ}クリアしたよ！ボスはもうすぐ。`,
    },
    roomsCleared: {
      en: text`You cleared every room in the forest!`,
      ja: text`森{もり}の部屋{へや}を全部{ぜんぶ}クリアしたよ！`,
    },
    bossDefeated: { en: text`You beat the forest boss!`, ja: text`森{もり}のボスをたおしたよ！` },
  },
  volcano: {
    bossWaiting: {
      en: text`You cleared every room in the volcano! The boss is waiting on the map.`,
      ja: text`火山{かざん}の部屋{へや}を全部{ぜんぶ}クリアしたよ！地図{ちず}でボスがまっているよ。`,
    },
    bossComingSoon: {
      en: text`You cleared every room in the volcano! The boss is coming soon.`,
      ja: text`火山{かざん}の部屋{へや}を全部{ぜんぶ}クリアしたよ！ボスはもうすぐ。`,
    },
    roomsCleared: {
      en: text`You cleared every room in the volcano!`,
      ja: text`火山{かざん}の部屋{へや}を全部{ぜんぶ}クリアしたよ！`,
    },
    bossDefeated: { en: text`You beat the volcano boss!`, ja: text`火山{かざん}のボスをたおしたよ！` },
    twistHint: {
      en: text`Hot! A glowing answer will jump to another square.`,
      ja: text`あつい！光{ひか}るこたえは、ほかのますにとぶよ。`,
    },
  },
  sea: {
    bossWaiting: {
      en: text`You cleared every room in the sea! The boss is waiting on the map.`,
      ja: text`海{うみ}の部屋{へや}を全部{ぜんぶ}クリアしたよ！地図{ちず}でボスがまっているよ。`,
    },
    bossComingSoon: {
      en: text`You cleared every room in the sea! The boss is coming soon.`,
      ja: text`海{うみ}の部屋{へや}を全部{ぜんぶ}クリアしたよ！ボスはもうすぐ。`,
    },
    roomsCleared: {
      en: text`You cleared every room in the sea!`,
      ja: text`海{うみ}の部屋{へや}を全部{ぜんぶ}クリアしたよ！`,
    },
    bossDefeated: { en: text`You beat the sea boss!`, ja: text`海{うみ}のボスをたおしたよ！` },
    twistHint: {
      en: text`Splash! Dark blue squares are deep water: slow to walk out of.`,
      ja: text`ざぶん！こい青{あお}のますはふかい水{みず}。出{で}るのがゆっくりになるよ。`,
    },
  },
  ice: {
    bossWaiting: {
      en: text`You cleared every room on the ice mountain! The boss is waiting on the map.`,
      ja: text`氷{こおり}の山{やま}の部屋{へや}を全部{ぜんぶ}クリアしたよ！地図{ちず}でボスがまっているよ。`,
    },
    bossComingSoon: {
      en: text`You cleared every room on the ice mountain! The boss is coming soon.`,
      ja: text`氷{こおり}の山{やま}の部屋{へや}を全部{ぜんぶ}クリアしたよ！ボスはもうすぐ。`,
    },
    roomsCleared: {
      en: text`You cleared every room on the ice mountain!`,
      ja: text`氷{こおり}の山{やま}の部屋{へや}を全部{ぜんぶ}クリアしたよ！`,
    },
    bossDefeated: { en: text`You beat the ice mountain boss!`, ja: text`氷{こおり}の山{やま}のボスをたおしたよ！` },
    twistHint: {
      en: text`Slippery! When you step off ice, you slide one more square.`,
      ja: text`つるつる！氷{こおり}のますから動{うご}くと、もう1ますすべるよ。`,
    },
  },
};

/** A region's text. Every region in the world must have some. */
export function regionText(regionId: string): RegionText {
  const t = regionStrings[regionId];
  if (!t) throw new Error(`No text for region "${regionId}"`);
  return t;
}
