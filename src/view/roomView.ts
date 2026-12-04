// Draws a room: the grid, the HUD, the rule and messages, and the sword
// swing animation. It reads game state and events and never changes them.

import { goodLeft, isDeep, isIce, sizeOf, swordReady, type Board, type GameEvent, type RoomState } from "../game";
import { clockText, inline, lines, stacked, toPlain, type Bilingual } from "../text";
import { strings } from "../text/strings";
import { bossSprite, MONSTER, PLAYER } from "./sprites";

/** The player drawn see-through, so the answer under them stays readable. */
const PLAYER_OVER_ANSWER = PLAYER.replace("<svg", '<svg style="opacity:.45"');
const SWING_MS = 600;

export interface RoomView {
  /** Start showing a new room on a board of this shape. `gridStyle` is a CSS
   *  class for the squares; `regionId` picks the boss, and is null in free
   *  play. */
  showRoom(rule: Bilingual, gridStyle: string, regionId: string | null, board: Board): void;
  /** Show a new question in the same room, without interrupting animations. */
  showQuestion(rule: Bilingual, gridStyle: string): void;
  /** Draw the room after a game step, playing animations for its events. */
  update(previous: RoomState, state: RoomState, events: readonly GameEvent[]): void;
  render(state: RoomState): void;
  say(...messages: Bilingual[]): void;
  /** Show how long the room has been played, in whole seconds. */
  showTime(seconds: number): void;
  /** Show the room's best time in whole seconds next to the clock, or
   *  nothing with null. */
  showBest(seconds: number | null): void;
}

export interface RoomViewElements {
  grid: HTMLElement;
  hud: HTMLElement;
  clock: HTMLElement;
  best: HTMLElement;
  rule: HTMLElement;
  message: HTMLElement;
}

export function createRoomView(el: RoomViewElements, onTap: (cell: number) => void): RoomView {
  let squares: HTMLButtonElement[] = [];
  let current: RoomState | undefined;
  /** The boss of the room's region. */
  let boss = MONSTER;
  let swingTimer: ReturnType<typeof setTimeout> | undefined;
  /** The time on show, so the clock is only redrawn when it changes. */
  let shownSeconds: number | undefined;

  function render(state: RoomState) {
    current = state;
    const { cells, player, monster, hearts, streak, config, bossHp, glow } = state;
    const full = swordReady(state);
    const isBoss = bossHp !== null;
    const enemy = isBoss ? boss : MONSTER;
    const enemyName = isBoss ? ", boss" : ", monster";
    squares.forEach((b, i) => {
      // Leave the player's square alone mid-swing so the animation plays out.
      if (b.classList.contains("swing") && i === player && b.querySelector(".sword")) return;
      const answer = cells[i] || "";
      b.innerHTML =
        i === player && answer
          ? answer + PLAYER_OVER_ANSWER
          : answer + (i === player ? PLAYER : "") + (i === monster ? enemy : "");
      const deep = isDeep(state, i);
      const ice = isIce(state, i);
      b.classList.toggle("burn", i === glow?.cell);
      b.classList.toggle("deep", deep);
      b.classList.toggle("ice", ice);
      b.setAttribute(
        "aria-label",
        (answer || "empty") +
          (deep ? ", deep water" : "") +
          (ice ? ", ice" : "") +
          (i === glow?.cell ? ", glowing" : "") +
          (i === player ? ", you" : "") +
          (i === monster ? enemyName : ""),
      );
    });
    el.grid.classList.toggle("glow", full);
    const gauge = [...Array(config.swordStreak).keys()]
      .map((i) => `<i${i < streak ? ' class="on"' : ""}></i>`)
      .join("");
    el.hud.innerHTML =
      "❤️".repeat(hearts) +
      "🖤".repeat(config.hearts - hearts) +
      `　⚔️ <span class="gauge${full ? " full" : ""}" role="meter" aria-label="Sword power" aria-valuemin="0" aria-valuemax="${config.swordStreak}" aria-valuenow="${streak}">${gauge}</span>` +
      (isBoss
        ? `　${inline(strings.boss)}: <span aria-label="${bossHp} of ${config.bossHp}">${"💜".repeat(bossHp)}${"🤍".repeat(config.bossHp! - bossHp)}</span>`
        : `　${inline(strings.left)}: ${goodLeft(state)}`);
  }

  /** Put down a fresh square for each cell of the board. */
  function layOut(board: Board) {
    squares = Array.from({ length: sizeOf(board) }, (_, i) => {
      const b = document.createElement("button");
      b.onclick = () => onTap(i);
      return b;
    });
    el.grid.replaceChildren(...squares);
    el.grid.style.gridTemplateColumns = `repeat(${board.cols}, 1fr)`;
  }

  function swing(cell: number) {
    const b = squares[cell];
    b.classList.add("swing");
    clearTimeout(swingTimer);
    swingTimer = setTimeout(() => {
      b.classList.remove("swing");
      if (current) render(current);
    }, SWING_MS);
  }

  return {
    showRoom(rule, gridStyle, regionId, board) {
      boss = regionId ? bossSprite(regionId) : MONSTER;
      clearTimeout(swingTimer);
      layOut(board);
      this.showQuestion(rule, gridStyle);
    },
    showQuestion(rule, gridStyle) {
      el.rule.innerHTML = stacked(rule);
      el.grid.className = gridStyle; // render() sets the glow class again
    },
    update(previous, state, events) {
      // Moving away cuts a swing short.
      if (state.player !== previous.player) squares[previous.player].classList.remove("swing");
      if (events.some((e) => e.type === "swing")) swing(state.player);
      render(state);
    },
    render,
    say(...messages) {
      el.message.innerHTML = lines(...messages);
    },
    showTime(seconds) {
      if (seconds === shownSeconds) return;
      shownSeconds = seconds;
      el.clock.textContent = `⏱️ ${clockText(seconds)}`;
    },
    showBest(seconds) {
      el.best.hidden = seconds === null;
      if (seconds === null) return;
      el.best.textContent = `🏆 ${clockText(seconds)}`;
      el.best.setAttribute("aria-label", `${toPlain(strings.bestTime.en)} / ${toPlain(strings.bestTime.ja)} ${clockText(seconds)}`);
    },
  };
}
