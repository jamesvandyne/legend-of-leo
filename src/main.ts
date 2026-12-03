// Wires the game together: content makes a room, the game core plays it,
// the view draws it, and input and the clock drive it. The world map picks
// which room to play and remembers which rooms are cleared.

import { createClock } from "./app/clock";
import { ALL_GRADES, toggleGrade } from "./app/grades";
import {
  availableGrades,
  generateRoom,
  kanjiReading,
  multiples,
  oneOf,
  sums,
  type RoomContent,
} from "./content";
import { bossConfig, createRoom, defaultConfig, refillBoard, step, type Action, type RoomState } from "./game";
import { SIZE } from "./game/board";
import { bindKeyboard } from "./input/controls";
import { strings } from "./text/strings";
import { createGradePicker } from "./view/gradePicker";
import { createMapView } from "./view/mapView";
import { messageFor } from "./view/messages";
import { fillText } from "./view/page";
import { createRoomView } from "./view/roomView";
import { bossStatus, bossWave, findRoom, forest, type Subject } from "./world";
import { loadProgress, markCleared, saveProgress } from "./world/progress";

/** Where the current room came from: a room on the map, the region's boss, or free play. */
type Route = { kind: "map"; roomId: string } | { kind: "boss" } | { kind: "free" };
type Scene = "map" | "room";

const $ = (id: string) => document.getElementById(id)!;
const rng = Math.random;
const clock = createClock();
const math = oneOf("math", [multiples, sums]);
const newContent: Record<Subject, (avoid?: string) => RoomContent> = {
  kanji: (avoid) => generateRoom(kanjiReading, { grades }, rng, SIZE, avoid),
  math: (avoid) => generateRoom(math, undefined, rng, SIZE, avoid),
};
/** CSS class for the grid: math answers use a smaller font. */
const GRID_STYLE: Record<Subject, string> = { kanji: "k", math: "m" };

const storage = (() => {
  try {
    return window.localStorage;
  } catch {
    return undefined; // storage blocked: play without saving
  }
})();
let progress = loadProgress(storage, availableGrades);
let grades = progress.grades;
let scene: Scene = "map";
let route: Route = { kind: "free" };
let subject: Subject = "kanji";
/** Which question wave of the boss fight is on the board, from 0. */
let wave = 0;
let lastKey: string | undefined;
let room: RoomContent;
let state: RoomState;

fillText(document);
const gradePicker = createGradePicker($("grades"), ALL_GRADES, availableGrades, (grade) => {
  const next = toggleGrade(grades, grade, availableGrades);
  if (next === grades) return;
  grades = next;
  progress = { ...progress, grades };
  saveProgress(storage, progress);
  gradePicker.show(grades);
});
gradePicker.show(grades);
const mapView = createMapView($("path"), enterMapRoom);
const view = createRoomView(
  { grid: $("grid"), hud: $("hud"), rule: $("rule"), message: $("msg") },
  SIZE,
  tap,
);

function showScene(next: Scene) {
  scene = next;
  $("map").hidden = next !== "map";
  $("room").hidden = next !== "room";
}

function openMap() {
  showScene("map");
  mapView.render(forest, progress.cleared);
}

function enterMapRoom(roomId: string) {
  if (roomId === forest.boss.id) {
    route = { kind: "boss" };
  } else {
    const mapRoom = findRoom(forest, roomId);
    if (!mapRoom) return;
    route = { kind: "map", roomId };
    subject = mapRoom.subject;
  }
  lastKey = undefined;
  showScene("room");
  start();
}

function freePlay(newSubject = subject) {
  route = { kind: "free" };
  subject = newSubject;
  lastKey = undefined;
  showScene("room");
  start();
}

function start() {
  const isBoss = route.kind === "boss";
  if (isBoss) {
    wave = 0;
    subject = bossWave(forest, wave);
  }
  $("modes").hidden = route.kind !== "free";
  $("mk").setAttribute("aria-pressed", String(subject === "kanji"));
  $("mm").setAttribute("aria-pressed", String(subject === "math"));
  room = newContent[subject](lastKey);
  lastKey = room.key;
  view.showRoom(room.rule, GRID_STYLE[subject]);
  state = createRoom(room, clock.now(), isBoss ? bossConfig : defaultConfig);
  view.say(isBoss ? strings.bossIntro : strings.ready);
  view.render(state);
}

function dispatch(action: Action) {
  if (scene !== "room") return;
  const result = step(state, action, clock.now(), rng);
  if (result.state === state) return;
  const previous = state;
  state = result.state;
  if (result.events.some((e) => e.type === "boardCleared")) nextWave();
  const message = messageFor(result.events, {
    swordStreak: state.config.swordStreak,
    explainWrong: room.explainWrong,
  });
  const won = result.events.some((e) => e.type === "roomClear" || e.type === "bossDefeated");
  const news = won ? recordClear() : [];
  if (message) view.say(...message, ...news);
  view.update(previous, state, result.events);
}

/** A boss room ran out of correct answers: put the next wave's question up. */
function nextWave() {
  wave++;
  subject = bossWave(forest, wave);
  room = newContent[subject](lastKey);
  lastKey = room.key;
  state = refillBoard(state, room);
  view.showQuestion(room.rule, GRID_STYLE[subject]);
}

/** Save a cleared map room or boss. Returns what to tell the player about the map. */
function recordClear() {
  if (route.kind === "free") return [];
  const before = progress;
  progress = markCleared(progress, route.kind === "boss" ? forest.boss.id : route.roomId);
  if (progress === before) return [];
  saveProgress(storage, progress);
  if (route.kind === "boss") return [];
  const boss = bossStatus(forest, progress.cleared);
  if (boss === "open") return [strings.bossWaiting];
  return [boss === "comingSoon" ? strings.forestCleared : strings.newRoomOpen];
}

const munch = () => dispatch({ type: "munch" });

/** Tapping a square walks there; tapping your own square stops walking and munches. */
function tap(cell: number) {
  if (state.over) return view.say(strings.pressNewRoom);
  const own = cell === state.player;
  dispatch({ type: "walkTo", cell });
  if (own) munch();
}

/** Run a button's action without leaving focus on it, so space munches. */
const onButton = (id: string, action: () => void) => {
  $(id).onclick = () => {
    $(id).blur();
    action();
  };
};

bindKeyboard(window, dispatch);
onButton("mk", () => freePlay("kanji"));
onButton("mm", () => freePlay("math"));
onButton("free", () => freePlay());
onButton("tomap", openMap);
onButton("new", start);
$("eat").onclick = munch;

openMap();
clock.start(() => dispatch({ type: "tick" }));
