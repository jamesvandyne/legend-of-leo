// The arcade in Skyline City, and the games in it.

import { concat, text, type Bilingual } from "../index";

const gems = (n: number): Bilingual => ({ en: n === 1 ? text`1 gem` : text`${n} gems`, ja: text`ジェム${n}こ` });

export const arcadeText = {
  name: { en: text`Skyline Arcade`, ja: text`スカイラインのゲームセンター` },

  // The one who looks after it.
  max: { en: text`Arcade Max`, ja: text`ゲーセンのマックス` },
  welcome: { en: text`Welcome to the Skyline Arcade!`, ja: text`ゲームセンターへようこそ！` },
  tryPaddle: { en: text`Try Paddle Ball on the big blue machine.`, ja: text`大{おお}きな青{あお}い台{だい}で、パドルボールをやってみて。` },
  tryClaw: { en: text`Try the claw machine for a Sophie plush!`, ja: text`クレーンゲームで、ソフィーのぬいぐるみをねらってみて！` },
  tryHockey: { en: text`Air hockey: first to 7 goals!`, ja: text`エアホッケーは、先{さき}に7点{てん}とったら勝{か}ち！` },
  bringFriend: { en: text`Bring a friend for a game for two!`, ja: text`友{とも}だちとふたりでも遊{あそ}べるよ！` },

  costsGems: { en: text`Every game costs gems. Beat monsters to win some!`, ja: text`ゲームにはジェムがいるよ。モンスターをたおして集{あつ}めよう！` },

  // What the grab button does at each machine.
  playClaw: { en: text`Play the claw machine`, ja: text`クレーンゲームをする` },
  playHockey: { en: text`Play air hockey`, ja: text`エアホッケーをする` },
  playPaddle: { en: text`Play Paddle Ball`, ja: text`パドルボールをする` },

  // Paying
  /** What a button does, and its price. */
  priced: (label: Bilingual, price: number): Bilingual => ({
    en: concat(label.en, text` (`, gems(price).en, text`)`),
    ja: concat(label.ja, text`（`, gems(price).ja, text`）`),
  }),
  needGems: (price: number): Bilingual => ({
    en: concat(text`You need `, gems(price).en, text` to play. Beat monsters to win some!`),
    ja: concat(text`遊{あそ}ぶには、`, gems(price).ja, text`がいるよ。モンスターをたおして集{あつ}めよう！`),
  }),

  // Choosing a game
  players: { en: text`Players`, ja: text`人数{にんずう}` },
  onePlayer: { en: text`1 player`, ja: text`1人{ひとり}` },
  twoPlayers: { en: text`2 players`, ja: text`2人{ふたり}` },
  level: { en: text`Level`, ja: text`強{つよ}さ` },
  levels: {
    easy: { en: text`Easy`, ja: text`かんたん` },
    normal: { en: text`Normal`, ja: text`ふつう` },
    hard: { en: text`Hard`, ja: text`むずかしい` },
  },
  menu: { en: text`Menu`, ja: text`メニュー` },
  wins: (n: number) => ({ en: text`Wins against the computer: ${n}`, ja: text`コンピューターに勝{か}った数{かず}: ${n}` }),
  leoWins: { en: text`Leo wins! You beat the computer!`, ja: text`レオの勝{か}ち！ コンピューターに勝{か}ったよ！` },
  computerWins: { en: text`The computer wins this time. Try again!`, ja: text`コンピューターの勝{か}ち。もう一回{いっかい}！` },

  // Paddle Ball
  paddle: { en: text`Paddle Ball`, ja: text`パドルボール` },
  paddleGoal: { en: text`Two paddles, one ball. First to 7 wins!`, ja: text`パドルでボールを打{う}ち返{かえ}そう。先{さき}に7点{てん}とったら勝{か}ち！` },
  paddleHow: {
    1: {
      en: text`Use ↑ and ↓ or W and S, or drag on the screen. The edge of the paddle sends the ball off at an angle!`,
      ja: text`↑と↓、WとS、または画面{がめん}をなぞって動{うご}かそう。パドルのはしに当{あ}てると、ななめに飛{と}ぶよ！`,
    },
    2: {
      en: text`Left: W and S. Right: ↑ and ↓. On a touch screen, each drags on their own half.`,
      ja: text`左{ひだり}はWとS、右{みぎ}は↑と↓。タッチ画面{がめん}では、自分{じぶん}のがわをなぞろう。`,
    },
  },
  serve: { en: text`Press Space or tap the screen to serve.`, ja: text`スペースキーか画面{がめん}のタップでサーブ！` },
  points: {
    leo: { en: text`Point for Leo! Space or tap to serve.`, ja: text`レオに1点{てん}！ スペースかタップでサーブ。` },
    computer: { en: text`Point for the computer. Space or tap to serve.`, ja: text`コンピューターに1点{てん}。スペースかタップでサーブ。` },
    left: { en: text`Point for the left! Space or tap to serve.`, ja: text`左{ひだり}に1点{てん}！ スペースかタップでサーブ。` },
    right: { en: text`Point for the right! Space or tap to serve.`, ja: text`右{みぎ}に1点{てん}！ スペースかタップでサーブ。` },
  },
  leftWins: { en: text`The left player wins!`, ja: text`左{ひだり}の人{ひと}の勝{か}ち！` },
  rightWins: { en: text`The right player wins!`, ja: text`右{みぎ}の人{ひと}の勝{か}ち！` },

  claw: {
    name: { en: text`Claw Machine`, ja: text`クレーンゲーム` },
    how: (price: number): Bilingual => ({
      en: concat(text`Move the claw with ◀ ▶ (or ← →), then press DROP (Space). Each drop costs `, gems(price).en, text`.`),
      ja: concat(text`◀ ▶（← →）で動{うご}かして、「おとす」（スペース）でおろそう！ 1回{いっかい}`, gems(price).ja, text`だよ。`),
    }),
    left: { en: text`Left`, ja: text`左{ひだり}` },
    right: { en: text`Right`, ja: text`右{みぎ}` },
    drop: { en: text`DROP`, ja: text`おとす` },
    missed: { en: text`Nothing this time. Try again!`, ja: text`つかめなかった。もう一回{いっかい}！` },
    slipped: { en: text`Oh no, it slipped!`, ja: text`あっ、おちちゃった！` },
    won: (prize: Bilingual) => ({ en: concat(text`You won a `, prize.en, text`!`), ja: concat(prize.ja, text`をゲット！`) }),
    yours: { en: text`Your prizes`, ja: text`もらった景品{けいひん}` },
    prizes: {
      sophie: { en: text`Sophie plush`, ja: text`ソフィーのぬいぐるみ` },
      dokka: { en: text`Dokka plush`, ja: text`ドッカのぬいぐるみ` },
      slimeKing: { en: text`Slime King plush`, ja: text`スライムの王{おう}のぬいぐるみ` },
      leo: { en: text`Leo plush`, ja: text`レオのぬいぐるみ` },
      bear: { en: text`teddy bear`, ja: text`クマのぬいぐるみ` },
      duck: { en: text`rubber duck`, ja: text`アヒルのおもちゃ` },
      slime: { en: text`slime plush`, ja: text`スライムのぬいぐるみ` },
      star: { en: text`star pillow`, ja: text`星{ほし}のクッション` },
    },
  },

  hockey: {
    name: { en: text`Air Hockey`, ja: text`エアホッケー` },
    goal: { en: text`Hit the puck into the other goal. First to 7 wins!`, ja: text`パックを相手{あいて}のゴールに入{い}れよう。先{さき}に7点{てん}とったら勝{か}ち！` },
    how: {
      1: {
        en: text`Drag on the table, or use the arrow keys or W, A, S and D. Move fast to hit hard!`,
        ja: text`台{だい}をなぞるか、矢印{やじるし}キー、W・A・S・Dで動{うご}かそう。すばやく動{うご}かすと、強{つよ}く打{う}てるよ！`,
      },
      2: {
        en: text`Bottom: arrow keys. Top: W, A, S and D. On a touch screen, each drags in their own half.`,
        ja: text`下{した}は矢印{やじるし}キー、上{うえ}はW・A・S・D。タッチ画面{がめん}では、自分{じぶん}のがわをなぞろう。`,
      },
    },
    go: { en: text`Go!`, ja: text`スタート！` },
    goals: {
      leo: { en: text`Goal for Leo!`, ja: text`レオのゴール！` },
      computer: { en: text`Goal for the computer.`, ja: text`コンピューターのゴール。` },
      bottom: { en: text`Goal for the bottom player!`, ja: text`下{した}の人{ひと}のゴール！` },
      top: { en: text`Goal for the top player!`, ja: text`上{うえ}の人{ひと}のゴール！` },
    },
    bottomWins: { en: text`The bottom player wins!`, ja: text`下{した}の人{ひと}の勝{か}ち！` },
    topWins: { en: text`The top player wins!`, ja: text`上{うえ}の人{ひと}の勝{か}ち！` },
  },
};
