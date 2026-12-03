// Wires the game together: content makes a room, the game core plays it,
// the view draws it, and input and the clock drive it.

import { createClock } from "./app/clock";
import {
  generateRoom,
  kanjiReading,
  multiples,
  oneOf,
  sums,
  type RoomContent,
} from "./content";
import { createRoom, step, type Action, type RoomState } from "./game";
import { SIZE } from "./game/board";
import { bindKeyboard } from "./input/controls";
import { strings } from "./text/strings";
import { messageFor } from "./view/messages";
import { fillText } from "./view/page";
import { createRoomView } from "./view/roomView";

type Mode = "k" | "m";

const $ = (id: string) => document.getElementById(id)!;
const rng = Math.random;
const clock = createClock();
const math = oneOf("math", [multiples, sums]);
const newContent: Record<Mode, (avoid?: string) => RoomContent> = {
  k: (avoid) => generateRoom(kanjiReading, { grades: [1] }, rng, SIZE, avoid),
  m: (avoid) => generateRoom(math, undefined, rng, SIZE, avoid),
};

fillText(document);
const view = createRoomView(
  { grid: $("grid"), hud: $("hud"), rule: $("rule"), message: $("msg") },
  SIZE,
  tap,
);

let mode: Mode = "k";
let lastKey: string | undefined;
let room: RoomContent;
let state: RoomState;

function start() {
  $("mk").setAttribute("aria-pressed", String(mode === "k"));
  $("mm").setAttribute("aria-pressed", String(mode === "m"));
  room = newContent[mode](lastKey);
  lastKey = room.key;
  view.showRoom(room.rule, mode);
  state = createRoom(room, clock.now());
  view.say(strings.ready);
  view.render(state);
}

function dispatch(action: Action) {
  const result = step(state, action, clock.now(), rng);
  if (result.state === state) return;
  const previous = state;
  state = result.state;
  const message = messageFor(result.events, {
    swordStreak: state.config.swordStreak,
    explainWrong: room.explainWrong,
  });
  if (message) view.say(...message);
  view.update(previous, state, result.events);
}

const munch = () => dispatch({ type: "munch" });

/** Tapping a square walks there; tapping your own square stops walking and munches. */
function tap(cell: number) {
  if (state.over) return view.say(strings.pressNewRoom);
  const own = cell === state.player;
  dispatch({ type: "walkTo", cell });
  if (own) munch();
}

/** Start a room without leaving focus on the button, so space munches.
 *  Choosing a mode starts fresh, so its first room may repeat the last one. */
const startFrom = (button: HTMLElement, newMode?: Mode) => {
  button.blur();
  if (newMode) {
    mode = newMode;
    lastKey = undefined;
  }
  start();
};

bindKeyboard(window, dispatch);
$("mk").onclick = () => startFrom($("mk"), "k");
$("mm").onclick = () => startFrom($("mm"), "m");
$("eat").onclick = munch;
$("new").onclick = () => startFrom($("new"));

start();
clock.start(() => dispatch({ type: "tick" }));
