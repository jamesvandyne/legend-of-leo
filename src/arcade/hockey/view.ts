// Air hockey on the page: its menu, its table, and who moves what.

import type { Bilingual } from "../../text";
import { strings } from "../../text/strings";
import { arcadeText } from "../../text/world3d/arcade";
import { addHockeyWin } from "../../world/arcadeWins";
import { button, lateButton, shortOfGems } from "../buttons";
import { bindFingers, bindKeys, type Finger, type Point } from "../controls";
import type { MatchOptions, Side } from "../match";
import { showMatchMenu } from "../matchMenu";
import { PRICES } from "../prices";
import { createStage, type GameStage } from "../stage";
import type { ArcadeGame, ArcadeHost } from "../types";
import { MALLET, newHockeyGame, PUCK, stepHockey, TABLE, type HockeyEvent, type HockeyMove, type HockeyState } from "./rules";

const FLASH_SECONDS = 0.6;
/** Quicker screens than this skip drawings: a finger is only heard from
 *  about 60 times a second, and its speed is how hard it hits. */
const SHORTEST_FRAME = 1 / 75;
const ARROWS = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"] as const;
const LETTERS = ["KeyW", "KeyS", "KeyA", "KeyD"] as const;
const RED = "#e74c3c";
const BLUE = "#3f8fd6";
const { hockey: words } = arcadeText;

export function createHockey(page: HTMLElement, host: ArcadeHost, onEvent: (event: HockeyEvent) => void): ArcadeGame {
  let options: MatchOptions = { players: 1, level: "normal" };
  let game: HockeyState | null = null;
  let stage: GameStage | null = null;
  let again: ReturnType<typeof lateButton> | null = null;
  let waited = 0;
  let flash = 0;
  /** Which mallet each finger holds. */
  let fingers = new Map<Finger, Side>();
  /** Where each mallet was last asked to go. */
  let wanted: [Point | undefined, Point | undefined] = [undefined, undefined];
  const keys = bindKeys([...ARROWS, ...LETTERS, "Space"], () => game !== null);

  function menu() {
    leave();
    showMatchMenu(page, {
      goal: words.goal,
      how: words.how,
      wins: host.fun().hockeyWins,
      options,
      price: PRICES.hockey,
      canPay: host.gems() >= PRICES.hockey,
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
    wanted = [undefined, undefined];
    waited = flash = 0;
  }

  function start() {
    if (!host.pay(PRICES.hockey)) return;
    leave();
    game = newHockeyGame(options);
    stage = createStage(page, { name: words.name, ...TABLE, widest: 520 });
    stage.controls.append(button(arcadeText.menu, "", menu));
    const sideAt = (y: number): Side => (options.players === 2 && y < TABLE.height / 2 ? 1 : 0);
    bindFingers(stage.canvas, TABLE.width, {
      down(finger, at) {
        const side = sideAt(at.y);
        fingers.set(finger, side);
        wanted[side] = at;
      },
      // The mouse moves a mallet without being pressed.
      move: (finger, at) => void (wanted[fingers.get(finger) ?? sideAt(at.y)] = at),
      up: (finger) => void fingers.delete(finger),
    });
    stage.say(words.go);
    stage.resize();
    stage.canvas.focus();
  }

  const push = ([up, down, left, right]: readonly string[]) => {
    const held = (code: string) => (keys.held(code) ? 1 : 0);
    return { x: held(right) - held(left), y: held(down) - held(up) };
  };
  const move = (side: Side, pushed: { x: number; y: number }): HockeyMove => {
    if (pushed.x || pushed.y) wanted[side] = undefined;
    return { ...pushed, to: wanted[side] };
  };
  const either = (a: { x: number; y: number }, b: { x: number; y: number }) => (a.x || a.y ? a : b);

  function hear(event: HockeyEvent) {
    onEvent(event);
    const alone = options.players === 1;
    if (event.type === "goal") {
      const { leo, computer, bottom, top } = words.goals;
      if (!host.calm()) flash = FLASH_SECONDS;
      stage!.say((alone ? [leo, computer] : [bottom, top])[event.side], event.side === 0 || !alone ? "good" : "bad");
    }
    if (event.type === "over") {
      const won = event.winner === 0;
      if (alone && won) host.keep(addHockeyWin(host.fun()));
      const says: Bilingual = alone ? (won ? arcadeText.leoWins : arcadeText.computerWins) : won ? words.bottomWins : words.topWins;
      stage!.say(says, won || !alone ? "good" : "bad");
      if (host.gems() >= PRICES.hockey) {
        again = lateButton(arcadeText.priced(strings.playAgain, PRICES.hockey), start);
        stage!.controls.prepend(again.el);
      } else stage!.controls.prepend(shortOfGems(PRICES.hockey));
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
    frame(passed) {
      if (!game || !stage) return;
      waited += passed;
      if (waited < SHORTEST_FRAME) return;
      const seconds = waited;
      waited = 0;
      const arrows = push(ARROWS);
      const letters = push(LETTERS);
      const next = stepHockey(
        game,
        [move(0, options.players === 2 ? arrows : either(arrows, letters)), move(1, letters)],
        seconds,
        Math.random,
      );
      game = next.state;
      flash -= seconds;
      next.events.forEach(hear);
      again?.wait(seconds);
      const shown = game;
      stage.draw((g) => paint(g, shown, flash > 0));
    },
  };
}

function paint(g: CanvasRenderingContext2D, { puck, mallets, score, players, over }: HockeyState, flashing: boolean) {
  const { width, height, goal, edge } = TABLE;
  const middle = width / 2;
  const half = height / 2;
  const dot = (x: number, y: number, radius: number, css: string) => {
    g.fillStyle = css;
    g.beginPath();
    g.arc(x, y, radius, 0, Math.PI * 2);
    g.fill();
  };
  const ring = (x: number, y: number, radius: number, from = 0, to = Math.PI * 2) => {
    g.beginPath();
    g.arc(x, y, radius, from, to);
    g.stroke();
  };

  g.fillStyle = "#dff3ff";
  g.fillRect(0, 0, width, height);
  // The holes the air comes out of.
  g.fillStyle = "#c4e6fa";
  g.beginPath();
  for (let y = 12; y < height; y += 24)
    for (let x = 12; x < width; x += 24) {
      g.moveTo(x + 1.6, y);
      g.arc(x, y, 1.6, 0, Math.PI * 2);
    }
  g.fill();
  g.lineWidth = 4;
  g.strokeStyle = RED;
  g.beginPath();
  g.moveTo(0, half);
  g.lineTo(width, half);
  g.stroke();
  ring(middle, half, 60);
  g.strokeStyle = BLUE;
  ring(middle, 0, 90, 0, Math.PI);
  ring(middle, height, 90, Math.PI, Math.PI * 2);
  g.strokeStyle = "#2f3fd8";
  g.lineWidth = edge * 2;
  g.strokeRect(0, 0, width, height);
  g.fillStyle = "#1a1030";
  g.fillRect(middle - goal / 2, 0, goal, 8);
  g.fillRect(middle - goal / 2, height - 8, goal, 8);

  const font = (size: number) => (g.font = `bold ${size}px "Press Start 2P",ui-monospace,Menlo,Consolas,monospace`);
  font(40);
  g.textAlign = "right";
  g.fillStyle = "rgba(231,76,60,.6)";
  g.fillText(String(score[1]), width - 16, half - 14);
  g.fillStyle = "rgba(63,143,214,.75)";
  g.fillText(String(score[0]), width - 16, half + 42);
  font(15);
  g.textAlign = "left";
  g.fillStyle = "#c0392b";
  g.fillText(players === 2 ? "P2" : "CPU", 14, half - 12);
  g.fillStyle = "#1f6bb0";
  g.fillText(players === 2 ? "P1" : "LEO", 14, half + 23);

  mallets.forEach(({ x, y }, side) => {
    const css = side === 0 ? BLUE : RED;
    dot(x + 3, y + 4, MALLET, "rgba(0,0,0,.13)");
    dot(x, y, MALLET, css);
    dot(x, y, MALLET * 0.62, "rgba(255,255,255,.33)");
    dot(x, y, MALLET * 0.42, css);
  });
  if (over) return;
  dot(puck.x + 2, puck.y + 3, PUCK, "rgba(0,0,0,.2)");
  dot(puck.x, puck.y, PUCK, flashing ? "#ffe14a" : "#1a1a1a");
  g.strokeStyle = "#ffe14a";
  g.lineWidth = 2;
  ring(puck.x, puck.y, PUCK * 0.6);
}
