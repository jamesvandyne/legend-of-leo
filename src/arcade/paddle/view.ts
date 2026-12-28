// Paddle Ball on the page: its menu, its screen, and who moves what.

import { strings } from "../../text/strings";
import type { Bilingual } from "../../text";
import { arcadeText } from "../../text/world3d/arcade";
import { addPaddleWin } from "../../world/arcadeWins";
import { button, lateButton, shortOfGems } from "../buttons";
import { bindFingers, bindKeys, type Finger } from "../controls";
import type { MatchOptions, Side } from "../match";
import { showMatchMenu } from "../matchMenu";
import { PRICES } from "../prices";
import { createStage, type GameStage } from "../stage";
import type { ArcadeGame, ArcadeHost } from "../types";
import { newPaddleGame, PADDLE, stepPaddle, TABLE, type PaddleEvent, type PaddleMove, type PaddleState } from "./rules";

const FLASH_SECONDS = 0.08;
const FONT = '"Press Start 2P",ui-monospace,Menlo,Consolas,monospace';

export function createPaddle(page: HTMLElement, host: ArcadeHost, onEvent: (event: PaddleEvent) => void): ArcadeGame {
  let options: MatchOptions = { players: 1, level: "normal" };
  let game: PaddleState | null = null;
  let stage: GameStage | null = null;
  let again: ReturnType<typeof lateButton> | null = null;
  let serve = false;
  let flash = 0;
  /** Which paddle each finger holds, and where. */
  let fingers = new Map<Finger, { side: Side; y: number }>();
  const keys = bindKeys(["ArrowUp", "ArrowDown", "KeyW", "KeyS", "Space"], () => game !== null, (code) => {
    if (code === "Space") serve = true;
  });

  function menu() {
    leave();
    showMatchMenu(page, {
      goal: arcadeText.paddleGoal,
      how: arcadeText.paddleHow,
      wins: host.fun().paddleWins,
      options,
      price: PRICES.paddle,
      canPay: host.gems() >= PRICES.paddle,
      start(chosen) {
        options = chosen;
        start();
      },
    });
  }

  function leave() {
    game = stage = again = null;
    keys.release();
    fingers = new Map();
    serve = false;
    flash = 0;
  }

  function start() {
    if (!host.pay(PRICES.paddle)) return;
    leave();
    game = newPaddleGame(options, Math.random);
    stage = createStage(page, { name: arcadeText.paddle, ...TABLE, widest: 720 });
    stage.controls.append(button(arcadeText.menu, "", menu));
    bindFingers(stage.canvas, TABLE.width, {
      down(finger, { x, y }) {
        fingers.set(finger, { side: options.players === 2 && x > TABLE.width / 2 ? 1 : 0, y });
        serve = true;
      },
      move(finger, { y }) {
        const held = fingers.get(finger);
        if (held) fingers.set(finger, { ...held, y });
      },
      up: (finger) => void fingers.delete(finger),
    });
    stage.say(arcadeText.serve);
    stage.resize();
    stage.canvas.focus();
  }

  const push = (up: string, down: string) => (keys.held(down) ? 1 : 0) - (keys.held(up) ? 1 : 0);
  const arrows = () => push("ArrowUp", "ArrowDown");
  const letters = () => push("KeyW", "KeyS");
  const move = (side: Side, pushed: number): PaddleMove => {
    // The newest finger on that side.
    const held = Array.from(fingers.values()).filter((f) => f.side === side).pop();
    return { push: pushed, to: held?.y };
  };

  function hear(event: PaddleEvent) {
    onEvent(event);
    const alone = options.players === 1;
    if (event.type === "served") stage!.say(null);
    if (event.type === "hit" && !host.calm()) flash = FLASH_SECONDS;
    if (event.type === "point") {
      const { leo, computer, left, right } = arcadeText.points;
      stage!.say((alone ? [leo, computer] : [left, right])[event.side]);
    }
    if (event.type === "over") {
      const won = event.winner === 0;
      if (alone && won) host.keep(addPaddleWin(host.fun()));
      const says: Bilingual = alone ? (won ? arcadeText.leoWins : arcadeText.computerWins) : won ? arcadeText.leftWins : arcadeText.rightWins;
      stage!.say(says, won || !alone ? "good" : "bad");
      if (host.gems() >= PRICES.paddle) {
        again = lateButton(arcadeText.priced(strings.playAgain, PRICES.paddle), start);
        stage!.controls.prepend(again.el);
      } else stage!.controls.prepend(shortOfGems(PRICES.paddle));
      stage!.resize();
    }
  }

  return {
    open: menu,
    close() {
      leave();
      page.replaceChildren();
    },
    resize: () => stage?.resize(),
    frame(seconds) {
      if (!game || !stage) return;
      const next = stepPaddle(
        game,
        {
          left: move(0, options.players === 2 ? letters() : letters() || arrows()),
          right: move(1, arrows()),
          serve,
        },
        seconds,
        Math.random,
      );
      serve = false;
      game = next.state;
      flash -= seconds;
      next.events.forEach(hear);
      again?.wait(seconds);
      const shown = game;
      stage.draw((g) => paint(g, shown, flash > 0));
    },
  };
}

function paint(g: CanvasRenderingContext2D, { paddles, ball, score, stage, players }: PaddleState, flashing: boolean) {
  const { width, height } = TABLE;
  g.fillStyle = "#000";
  g.fillRect(0, 0, width, height);
  g.fillStyle = "#fff";
  for (let y = 6; y < height; y += 24) g.fillRect(width / 2 - 2, y, 4, 12);
  g.textAlign = "center";
  g.font = `bold 44px ${FONT}`;
  g.fillText(String(score[0]), width / 2 - 70, 56);
  g.fillText(String(score[1]), width / 2 + 70, 56);
  g.font = `bold 14px ${FONT}`;
  g.fillStyle = "#ffe14a";
  g.fillText(players === 2 ? "P1" : "LEO", width / 2 - 70, 78);
  g.fillText(players === 2 ? "P2" : "CPU", width / 2 + 70, 78);
  g.fillStyle = "#fff";
  const top = PADDLE.height / 2;
  g.fillRect(PADDLE.inset, paddles[0] - top, PADDLE.width, PADDLE.height);
  g.fillRect(width - PADDLE.inset - PADDLE.width, paddles[1] - top, PADDLE.width, PADDLE.height);
  if (stage !== "over") {
    if (flashing) g.fillStyle = "#ffe14a";
    g.fillRect(ball.x - 6, ball.y - 6, 12, 12);
  }
  // Lines, like an old television.
  g.fillStyle = "rgba(0,0,0,.18)";
  for (let y = 0; y < height; y += 3) g.fillRect(0, y, width, 1);
}
