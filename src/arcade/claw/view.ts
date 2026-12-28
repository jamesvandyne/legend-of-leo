// The claw machine on the page: its glass box, its buttons, and the prizes
// Leo has won.

import { stacked } from "../../text";
import { arcadeText } from "../../text/world3d/arcade";
import { plain } from "../../view/marks";
import { addPrize } from "../../world/arcadeWins";
import { button } from "../buttons";
import { bindKeys } from "../controls";
import { PRICES } from "../prices";
import { createStage, type GameStage } from "../stage";
import type { ArcadeGame, ArcadeHost } from "../types";
import { drawPrize } from "./prizes";
import { BOX, newClawGame, PRIZE_KINDS, stepClaw, type ClawEvent, type ClawState } from "./rules";

const DROP_KEYS = ["Space", "Enter", "ArrowDown"];
const { claw: words } = arcadeText;

export function createClaw(page: HTMLElement, host: ArcadeHost, onEvent: (event: ClawEvent) => void): ArcadeGame {
  // The pile stays as he left it until the page is closed.
  let game: ClawState | null = null;
  let stage: GameStage | null = null;
  let shelf: HTMLElement | null = null;
  let drop = false;
  /** Which way a held button pushes the claw. */
  let pushed = 0;
  const keys = bindKeys(["ArrowLeft", "ArrowRight", "KeyA", "KeyD", ...DROP_KEYS], () => stage !== null, (code) => {
    if (DROP_KEYS.includes(code)) drop = true;
  });
  const letGo = () => (pushed = 0);
  for (const end of ["mouseup", "touchend", "touchcancel", "blur"]) window.addEventListener(end, letGo);

  /** Held down to move the claw. */
  function arrow(way: -1 | 1): HTMLButtonElement {
    const b = document.createElement("button");
    b.className = "b claw-arrow";
    b.textContent = way < 0 ? "◀" : "▶";
    b.setAttribute("aria-label", plain(way < 0 ? words.left : words.right));
    const hold = (e: Event) => {
      // Focus stays on the picture, so the keys go on working.
      e.preventDefault();
      pushed = way;
    };
    b.addEventListener("mousedown", hold);
    b.addEventListener("mouseleave", letGo);
    b.addEventListener("touchstart", hold, { passive: false });
    return b;
  }

  function showPrizes() {
    const { prizes } = host.fun();
    const got = PRIZE_KINDS.filter((kind) => prizes[kind]);
    shelf!.replaceChildren(
      ...got.map((kind) => {
        const prize = document.createElement("span");
        prize.className = "prize";
        prize.setAttribute("role", "img");
        prize.title = plain(words.prizes[kind]);
        prize.setAttribute("aria-label", `${prize.title} ×${prizes[kind]}`);
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 112;
        drawPrize(canvas.getContext("2d")!, { kind, x: 56, y: 61, radius: 42, tilt: 0 });
        const count = document.createElement("b");
        count.textContent = `×${prizes[kind]}`;
        prize.append(canvas, count);
        return prize;
      }),
    );
  }

  function hear(event: ClawEvent) {
    onEvent(event);
    switch (event.type) {
      case "dropped":
        return stage!.say(null);
      case "missed":
        return stage!.say(words.missed);
      case "slipped":
        return stage!.say(words.slipped, "bad");
      case "won":
        host.keep(addPrize(host.fun(), event.kind));
        showPrizes();
        stage!.resize();
        return stage!.say(words.won(words.prizes[event.kind]), "good");
    }
  }

  return {
    open() {
      game ??= newClawGame(Math.random);
      stage = createStage(page, { name: words.name, width: BOX.width, height: BOX.height, widest: 560 });
      const press = button(words.drop, "wide claw-drop", () => {
        drop = true;
        stage!.canvas.focus();
      });
      const pad = document.createElement("div");
      pad.className = "claw-pad";
      pad.append(arrow(-1), press, arrow(1));
      shelf = document.createElement("div");
      shelf.className = "prizes";
      const heading = document.createElement("p");
      heading.className = "prizes-name";
      heading.innerHTML = stacked(words.yours).replace("<br>", " / ");
      stage.controls.append(pad, heading, shelf);
      showPrizes();
      stage.say(words.how(PRICES.claw));
      stage.resize();
      stage.canvas.focus();
    },
    close() {
      stage = shelf = null;
      drop = false;
      letGo();
      keys.release();
      page.replaceChildren();
    },
    resize: () => stage?.resize(),
    frame(seconds) {
      if (!game || !stage) return;
      const held = (...codes: string[]) => (codes.some((c) => keys.held(c)) ? 1 : 0);
      const push = held("ArrowRight", "KeyD") - held("ArrowLeft", "KeyA") + pushed;
      // Pressed again while the claw is busy, it costs nothing.
      if (drop && game.stage === "waiting" && !host.pay(PRICES.claw)) {
        drop = false;
        stage.say(arcadeText.needGems(PRICES.claw), "bad");
      }
      const next = stepClaw(game, { push, drop }, seconds, Math.random);
      drop = false;
      game = next.state;
      next.events.forEach(hear);
      const shown = game;
      stage.draw((g) => paint(g, shown));
    },
  };
}

function paint(g: CanvasRenderingContext2D, { x, y, open, prizes, held }: ClawState) {
  const { width, height, chute, floor } = BOX;
  const back = g.createLinearGradient(0, 0, 0, height);
  back.addColorStop(0, "#2a1a5a");
  back.addColorStop(1, "#5a2a7a");
  g.fillStyle = back;
  g.fillRect(0, 0, width, height);
  g.fillStyle = "rgba(255,255,255,.06)";
  for (let line = 0; line < width; line += 24) g.fillRect(line, 0, 1, height);
  g.fillStyle = "#3a2a6a";
  g.fillRect(0, floor, width, height - floor);
  g.fillStyle = "#1a0d2a";
  g.fillRect(0, floor - 70, chute, height - floor + 70);
  g.fillStyle = "#ff3fa4";
  g.fillRect(chute - 6, floor - 74, 8, height - floor + 74);
  g.fillStyle = "#ffe14a";
  g.font = 'bold 14px "Press Start 2P",ui-monospace,Menlo,Consolas,monospace';
  g.textAlign = "center";
  g.fillText("PRIZE", chute / 2 - 3, floor - 40);
  g.fillText("▼", chute / 2 - 3, floor - 20);

  for (const p of prizes) if (p.id !== held) drawPrize(g, p);

  // The rail, the cable and the claw.
  g.fillStyle = "#c9ccd0";
  g.fillRect(0, 20, width, 8);
  g.fillRect(x - 14, 14, 28, 20);
  g.fillRect(x - 2, 30, 4, y - 30);
  g.fillStyle = g.strokeStyle = "#e0e3e6";
  g.fillRect(x - 16, y, 32, 14);
  g.lineWidth = 6;
  g.lineCap = "round";
  const spread = 10 + open * 16;
  for (const side of [-1, 1]) {
    g.beginPath();
    g.moveTo(x + side * 10, y + 12);
    g.lineTo(x + side * (spread + 6), y + 30);
    g.lineTo(x + side * (spread - 8 + (1 - open) * 6), y + 46);
    g.stroke();
  }
  const caught = prizes.find((p) => p.id === held);
  if (caught) drawPrize(g, caught);

  // A shine across the glass.
  g.fillStyle = "rgba(255,255,255,.09)";
  g.beginPath();
  g.moveTo(width * 0.62, 0);
  g.lineTo(width * 0.72, 0);
  g.lineTo(width * 0.4, height);
  g.lineTo(width * 0.3, height);
  g.fill();
}
