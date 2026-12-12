// Draws a room: the grid, the HUD, the rule, messages in a speech bubble by
// Leo, and the sword swing animation. It reads game state and events and never changes them.

import { goodLeft, isDeep, isIce, sizeOf, swordReady, type Board, type GameEvent, type RoomState } from "../game";
import { clockText, inline, lines, stacked, type Bilingual } from "../text";
import { strings } from "../text/strings";
import { lanternSvg, type Pane } from "./lantern";
import { plain } from "./marks";
import type { Tone } from "./messages";
import { bossSprite, MONSTER } from "./sprites";

const SWING_MS = 600;
/** How long a message bubble stays, by tone: a mistake's explanation and
 *  news such as a hint get time to be read, a quick cheer less. */
const BUBBLE_MS: Record<Tone, number> = { bad: 3000, news: 3000, good: 2000, sword: 2000 };
/** The gap between Leo's square and the bubble's tail, in px. */
const BUBBLE_GAP = 10;
/** One heart of the HUD's hearts and boss meter; CSS colours it. */
const HEART = `<svg viewBox="0 0 16 15" aria-hidden="true"><path d="M8 14.5C3 10.6 0 7.9 0 4.6 0 2 2 0 4.4 0 5.9 0 7.2.8 8 2 8.8.8 10.1 0 11.6 0 14 0 16 2 16 4.6c0 3.3-3 6-8 9.9z"/></svg>`;

export interface RoomView {
  /** Start showing a new room on a board of this shape. `gridStyle` is a CSS
   *  class for the squares; `placeId` picks the boss (a region's place
   *  shares its id), and is null in free play. */
  showRoom(rule: Bilingual, gridStyle: string, placeId: string | null, board: Board): void;
  /** Show a new question in the same room, without interrupting animations. */
  showQuestion(rule: Bilingual, gridStyle: string): void;
  /** Draw the room after a game step, playing animations for its events. */
  update(previous: RoomState, state: RoomState, events: readonly GameEvent[]): void;
  render(state: RoomState): void;
  /** Show messages in a speech bubble by Leo, coloured by their tone. */
  say(tone: Tone, ...messages: Bilingual[]): void;
  /** Show how long the room has been played, in whole seconds. */
  showTime(seconds: number): void;
  /** Show the room's best time in whole seconds next to the clock, or
   *  nothing with null. */
  showBest(seconds: number | null): void;
  /** Show the Ink King fight's lantern with these panes, or hide it with
   *  null. Fresh panes are celebrated. */
  showLantern(panes: readonly Pane[] | null): void;
}

export interface RoomViewElements {
  grid: HTMLElement;
  hud: HTMLElement;
  clock: HTMLElement;
  best: HTMLElement;
  rule: HTMLElement;
  /** The speech bubble, inside a positioned box that also holds the grid. */
  message: HTMLElement;
  /** A chip for the lantern lit during the Ink King's fight. */
  lantern: HTMLElement;
}

/** `drawLeo` gives Leo as an SVG string, in the gear he uses. */
export function createRoomView(el: RoomViewElements, onTap: (cell: number) => void, drawLeo: () => string): RoomView {
  let squares: HTMLButtonElement[] = [];
  let current: RoomState | undefined;
  /** Leo as he is dressed in this room. */
  let leo = "";
  /** Leo drawn see-through, so the answer under him stays readable. */
  let leoOverAnswer = "";
  /** The boss of the room's region. */
  let boss = MONSTER;
  let swingTimer: ReturnType<typeof setTimeout> | undefined;
  /** The time on show, so the clock is only redrawn when it changes. */
  let shownSeconds: number | undefined;
  /** The stats last drawn, to bump the ones that went down. */
  let shown: { hearts: number; left: number; bossHp: number | null } | undefined;
  let cols = 1;
  let bubbleTimer: ReturnType<typeof setTimeout> | undefined;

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
          ? answer + leoOverAnswer
          : answer + (i === player ? leo : "") + (i === monster ? enemy : "");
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
    const left = goodLeft(state);
    // A stat that just went down bumps, so a lost heart or a munch is noticed.
    const bump = (now: number, before: number | undefined) => (before !== undefined && now < before ? " bump" : "");
    const pips = (on: number, all: number, cls: string) =>
      `<i class="pips ${cls}">${HEART.repeat(on)}${HEART.replace("<svg", '<svg class="off"').repeat(all - on)}</i>`;
    const danger = !config.monster
      ? ""
      : `<span class="stat hearts${bump(hearts, shown?.hearts)}" role="img" aria-label="${hearts} of ${config.hearts} hearts">${pips(hearts, config.hearts, "life")}</span>` +
      `<span class="stat sword"><span aria-hidden="true">⚔️</span><span class="gauge${full ? " full" : ""}" role="meter" aria-label="Sword power" aria-valuemin="0" aria-valuemax="${config.swordStreak}" aria-valuenow="${streak}">${gauge}</span></span>`;
    el.hud.innerHTML =
      danger +
      (isBoss
        ? `<span class="stat boss${bump(bossHp, shown?.bossHp ?? undefined)}"><span class="label">${inline(strings.boss)}</span><span role="img" aria-label="${bossHp} of ${config.bossHp}">${pips(bossHp, config.bossHp!, "boss-hp")}</span></span>`
        : `<span class="stat left${bump(left, shown?.left)}"><span class="label">${inline(strings.left)}</span><span class="count">${left}</span></span>`);
    shown = { hearts, left, bossHp };
    placeBubble();
  }

  /** Put the bubble by Leo's square: below it in the top half of the board,
   *  above it in the bottom half, kept inside the board. */
  function placeBubble() {
    const bubble = el.message;
    const square = current && squares[current.player];
    if (!square || !bubble.classList.contains("show")) return;
    const box = bubble.offsetParent?.getBoundingClientRect();
    if (!box) return;
    const sq = square.getBoundingClientRect();
    const rows = squares.length / cols;
    const below = Math.floor(current!.player / cols) < rows / 2;
    const centre = sq.left - box.left + sq.width / 2;
    const left = Math.max(0, Math.min(centre - bubble.offsetWidth / 2, box.width - bubble.offsetWidth));
    const top = below ? sq.bottom - box.top + BUBBLE_GAP : sq.top - box.top - bubble.offsetHeight - BUBBLE_GAP;
    bubble.classList.toggle("below", below);
    bubble.style.left = `${left}px`;
    bubble.style.top = `${top}px`;
    bubble.style.setProperty("--tail", `${centre - left}px`);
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
    el.grid.style.setProperty("--cols", String(board.cols));
    cols = board.cols;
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
    showRoom(rule, gridStyle, placeId, board) {
      leo = drawLeo();
      leoOverAnswer = leo.replace("<svg", '<svg style="opacity:.45"');
      boss = placeId ? bossSprite(placeId) : MONSTER;
      shown = undefined;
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
    say(tone, ...messages) {
      const bubble = el.message;
      bubble.innerHTML = lines(...messages);
      bubble.className = `bubble ${tone}`;
      void bubble.offsetWidth; // restart the pop-in animation
      bubble.classList.add("show");
      placeBubble();
      clearTimeout(bubbleTimer);
      bubbleTimer = setTimeout(() => bubble.classList.remove("show"), BUBBLE_MS[tone]);
    },
    showTime(seconds) {
      if (seconds === shownSeconds) return;
      shownSeconds = seconds;
      el.clock.textContent = `⏱️ ${clockText(seconds)}`;
    },
    showLantern(panes) {
      el.lantern.hidden = panes === null;
      if (panes === null) return;
      const lit = panes.filter((p) => p.lit).length;
      el.lantern.innerHTML = lanternSvg(panes, `Lantern: ${lit} of ${panes.length} panes lit`);
    },
    showBest(seconds) {
      el.best.hidden = seconds === null;
      if (seconds === null) return;
      el.best.textContent = `🏆 ${clockText(seconds)}`;
      el.best.setAttribute("aria-label", `${plain(strings.bestTime)} ${clockText(seconds)}`);
    },
  };
}
