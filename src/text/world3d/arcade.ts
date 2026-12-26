// The arcade in Skyline City, and the games in it.

import { concat, text, type Bilingual } from "../index";

export const arcadeText = {
  name: { en: text`Skyline Arcade`, ja: text`スカイラインのゲームセンター` },

  // The one who looks after it.
  max: { en: text`Arcade Max`, ja: text`ゲーセンのマックス` },
  welcome: { en: text`Welcome to the Skyline Arcade!`, ja: text`ゲームセンターへようこそ！` },
  tryPaddle: { en: text`Try Paddle Ball on the big blue machine.`, ja: text`大{おお}きな青{あお}い台{だい}で、パドルボールをやってみて。` },
  tryClaw: { en: text`Try the claw machine for a Sophie plush!`, ja: text`クレーンゲームで、ソフィーのぬいぐるみをねらってみて！` },
  bringFriend: { en: text`Bring a friend for a game for two!`, ja: text`友{とも}だちとふたりでも遊{あそ}べるよ！` },

  // What the grab button does at each machine.
  playClaw: { en: text`Play the claw machine`, ja: text`クレーンゲームをする` },
  playPaddle: { en: text`Play Paddle Ball`, ja: text`パドルボールをする` },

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
    how: { en: text`Move the claw with ◀ ▶ (or ← →), then press DROP (Space).`, ja: text`◀ ▶（← →）で動{うご}かして、「おとす」（スペース）でおろそう！` },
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
      slimeKing: { en: text`Slime King plush`, ja: text`スライムキングのぬいぐるみ` },
      leo: { en: text`Leo plush`, ja: text`レオのぬいぐるみ` },
      bear: { en: text`teddy bear`, ja: text`クマのぬいぐるみ` },
      duck: { en: text`rubber duck`, ja: text`アヒルのおもちゃ` },
      slime: { en: text`slime plush`, ja: text`スライムのぬいぐるみ` },
      star: { en: text`star pillow`, ja: text`星{ほし}のクッション` },
    },
  },
};
