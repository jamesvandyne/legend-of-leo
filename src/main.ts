// Wires the game together: content makes a room, the game core plays it,
// the view draws it, and input and the clock drive it. The world map picks
// which room to play and remembers which rooms are cleared.

import "./polyfills";
import { askQuestion, recordMunches, withLeft, type AnswerGroup } from "./app/answers";
import { createClock } from "./app/clock";
import { createArcade, type ArcadeGameId } from "./arcade";
import { clawCue, hockeyCue, paddleCue } from "./arcade/sounds";
import {
  allGolden as allLoavesGolden,
  bake,
  bakeryGrade,
  currentWord,
  isFinished as isBakingFinished,
  isFull,
  newBakeryRound,
  nextOrder,
  placeBun,
  takeBack,
  type BakeryRound,
} from "./app/bakeryRound";
import { creditDojo, newDojoRound, type DojoRound } from "./app/dojoRound";
import {
  cleanBoards,
  currentBoard,
  isLastBoard,
  MUNCH_BOARDS,
  munchConfig,
  munched,
  newMunchRound,
  nextBoard,
  type MunchRound,
} from "./app/munchRound";
import {
  currentBuild,
  glowingPart,
  isFinished as isBuildingFinished,
  newWorkshopRound,
  nextPlan,
  tapPart,
  type WorkshopRound,
} from "./app/workshopRound";
import { endChoices, nextRoute, type EndChoice, type Route } from "./app/flow";
import { ALL_GRADES, toggleGrade } from "./app/grades";
import {
  allGolden,
  currentPaddle,
  isFinished,
  isGolden,
  litPaddles,
  missedPaddles,
  newMillRound,
  nextFact,
  nextWheel,
  tapSack,
  type MillRound,
} from "./app/millRound";
import {
  availableGrades,
  generateRoom,
  kanjiReading,
  math,
  remember,
  type RoomContent,
} from "./content";
import { dojoRoom } from "./content/dojo";
import { bookKanji, taughtReadings } from "./content/kanji";
import { fact, KIND_TEXT, paddleNumbers, wheelsFor, WHEEL_KINDS, wrongSack, type Wheel } from "./content/mill";
import { buildsFor } from "./content/parts";
import { wordGrades, wordReading, wordsByGrade, type BakeResult } from "./content/words";
import {
  bossConfig,
  changeTwist,
  createRoom,
  defaultConfig,
  dojoConfig,
  needsNewQuestion,
  refillBoard,
  roomTime,
  sizeOf,
  stars,
  step,
  type Action,
  type GameConfig,
  type RoomState,
  wholeSeconds,
} from "./game";
import { bindKeyboard } from "./input/controls";
import { cuesFor, type Cue } from "./sound/cues";
import { phaseTrackFor, trackFor } from "./sound/music";
import { loadSoundSettings, saveSoundSettings, type SoundSettings } from "./sound/settings";
import { createSound } from "./sound/synth";
import { concat, inline, text, type Bilingual } from "./text";
import { placeName, regionText, strings } from "./text/strings";
import { desertText } from "./text/world3d/desert";
import { createBakeryView, type OrderShown } from "./view/bakeryView";
import { createBookView } from "./view/bookView";
import { createWorkshopView, formula, type PlanShown } from "./view/workshopView";
import { createEndPanel, type Score } from "./view/endPanel";
import { createGradePicker } from "./view/gradePicker";
import { leoSvg } from "./view/leo";
import { createMapView } from "./view/mapView";
import { createOverworldView } from "./view/overworldView";
import { createMillView, SPIN_MS, type WheelShown } from "./view/millView";
import { mapNewsMessage, messageFor, placesOpenedMessages, toneFor } from "./view/messages";
import { fillText } from "./view/page";
import { createRoomView } from "./view/roomView";
import { createShopView } from "./view/shopView";
import { NOTE_ICON, showSoundIcon, SPEAKER_ICON } from "./view/soundIcons";
import { drawTitleArt } from "./view/titleView";
import { createVillageView } from "./view/villageView";
import {
  bossHpFor,
  bossWave,
  canEnter,
  canEnterPlace,
  finalBoss,
  finalPhase,
  fightLantern,
  finalPhases,
  findRoom,
  forest,
  heartGained,
  heartsFor,
  mapNews,
  overworld,
  phaseEnds,
  phaseStartHp,
  phaseTwist,
  pieceGained,
  placesOpened,
  regions,
  withTwist,
  type Place,
  type Region,
  type Subject,
} from "./world";
import { trade, usePiece } from "./world/gear";
import { dayOf, kanjiStars, masteredCount, MAX_STARS, weakest } from "./world/kanjiBook";
import {
  addBookNews,
  enterDojo,
  loadProgress,
  recordFound,
  recordInkKingWin,
  recordBuilt,
  recordWheel,
  recordWin as recordWinIn,
  recordWord,
  saveProgress,
  seeKanji,
  type Progress,
} from "./world/progress";
import { addFairRound } from "./world/fairWins";
import { createWorld3dScreen } from "./world3d";
import type { ScreenId } from "./world3d/rules";
import { village, type Building, type BuildingKind } from "./world/village";

type Scene = "title" | "world" | "map" | "village" | "shop" | "mill" | "bakery" | "workshop" | "book" | "arcade" | "room" | "world3d";

const $ = (id: string) => document.getElementById(id)!;
const rng = Math.random;
const clock = createClock();
const newContent: Record<Subject, (config: GameConfig, asked: readonly string[]) => RoomContent> = {
  kanji: (config, asked) =>
    generateRoom(kanjiReading, { grades }, rng, sizeOf(config.board), config.correctSquares, asked),
  math: (config, asked) => generateRoom(math, { grades }, rng, sizeOf(config.board), config.correctSquares, asked),
};
/** CSS class for the grid: math answers use a smaller font. */
const GRID_STYLE: Record<Subject, string> = { kanji: "k", math: "m" };
/** How many kanji a Dojo round from the book practises. */
const DOJO_ROUND = 10;
/** How long a cleared Dojo board stays up before the next kanji. */
const DOJO_NEXT_MS = 900;
/** How long a right answer at the mill stays up before the next question. */
const MILL_NEXT_MS = 1500;
/** How long two buns sit in the oven before they bake. */
const BAKE_MS = 500;
/** How long a fresh loaf stays up before the next order. */
const BAKERY_NEXT_MS = 2000;
/** How long a finished kanji stays up before the next plan. */
const WORKSHOP_NEXT_MS = 2000;

const storage = (() => {
  try {
    return window.localStorage;
  } catch {
    return undefined; // storage blocked: play without saving
  }
})();
let progress = loadProgress(storage, availableGrades);
let grades = progress.grades;
let soundSettings = loadSoundSettings(storage);
const sound = createSound(window, soundSettings);
let scene: Scene = "title";
let route: Route = { kind: "free" };
/** The region whose room path the map shows: the last one picked on the overworld. */
let mapRegion: Region = forest;
let subject: Subject = "kanji";
/** Which question wave of the boss fight is on the board, from 0. */
let wave = 0;
/** The phase of the Ink King's fight on now, or null in any other room. */
let phase: Region | null = null;
/** The furthest phase of the Ink King's fight reached since his last
 *  defeat: losing or quitting starts the next fight there. Kept until the
 *  page is closed, not saved. */
let phaseReached: Region = finalPhases[0];
/** Whether this fight with the Ink King started after his first phase, so
 *  it earns no stars or time. */
let continued = false;
/** The questions already asked in each world (a region, or free play),
 *  so a world asks every question before repeating one. Kept until the page
 *  is closed. */
const asked = new Map<string, string[]>();
let room: RoomContent;
let state: RoomState;
/** The Dojo round being played, or null outside the Dojo. */
let dojo: DojoRound | null = null;
let dojoTimer: ReturnType<typeof setTimeout> | undefined;
/** The round of Number Munch being played, or null elsewhere. */
let munchRound: MunchRound | null = null;
/** Whether the room is one of those with no monster, clock or pause. */
const isCalm = () => dojo !== null || munchRound !== null;
/** The mill's wheels left part-way, by id. Kept until the page is closed. */
const millRounds = new Map<string, MillRound>();
/** The wheel being turned at the mill, or null elsewhere. */
let millRound: MillRound | null = null;
let millTimer: ReturnType<typeof setTimeout> | undefined;
/** The orders being baked at the bakery, or null elsewhere. */
let bakeryRound: BakeryRound | null = null;
/** The loaves as they stood when the round began, to tell a new seal. */
let loavesBefore: Progress["words"] = {};
let bakeryTimer: ReturnType<typeof setTimeout> | undefined;
/** The kanji being built at the workshop, or null elsewhere. */
let workshopRound: WorkshopRound | null = null;
let workshopTimer: ReturnType<typeof setTimeout> | undefined;
/** Whether free play is paused: the clock stops and the room takes no input. */
let paused = false;
/** The answers munched this room, by question, for the end panel. */
let answers: AnswerGroup[] = [];
/** The kanji this room put in the Kanji Book, for the end panel. */
let found: string[] = [];
/** What was cleared before a boss win that earned something, so the world
 *  map can celebrate what opened. Used by going straight on to the world,
 *  and dropped by going anywhere else. */
let celebrateFrom: readonly string[] | undefined;

fillText(document);
const gradePicker = createGradePicker($("grades"), ALL_GRADES, availableGrades, (grade) => {
  const next = toggleGrade(grades, grade, availableGrades);
  if (next === grades) return;
  grades = next;
  progress = { ...progress, grades };
  saveProgress(storage, progress);
  gradePicker.show(grades, progress.inkKingGrades);
});
gradePicker.show(grades, progress.inkKingGrades);
const overworldView = createOverworldView({ picture: $("places"), lantern: $("lantern") }, enterPlace);
const mapView = createMapView({ heading: $("region"), list: $("path") }, enterMapRoom);
const villageView = createVillageView($("buildings"), enterBuilding);
$("village-name").innerHTML = inline(placeName("village"));
const panel = createEndPanel($("panel"), drawLeo);
const bookView = createBookView($("bookpage"), {
  openPage(grade) {
    const news = progress.newKanji;
    keep(seeKanji(progress, bookKanji(grade)));
    return news;
  },
  practiceTen: (grade) =>
    startDojo(grade, weakest(progress.kanji, bookKanji(grade), taughtReadings, dayOf(new Date()), DOJO_ROUND, rng)),
  practiceOne: (grade, kanji) => startDojo(grade, [kanji]),
  leave: () => leaveBuilding("dojo"),
  leaveLabel,
});
const shopView = createShopView($("shoppage"), {
  trade(piece) {
    const gear = trade(progress.gear, piece, coinsEarned());
    if (gear === progress.gear) return progress.gear;
    keep({ ...progress, gear });
    sound.play({ name: "trade" });
    return gear;
  },
  use(piece) {
    const gear = usePiece(progress.gear, piece);
    if (gear !== progress.gear) keep({ ...progress, gear });
    sound.play({ name: "select" });
    return gear;
  },
});
const bakeryView = createBakeryView($("bakerypage"), {
  shelf: (grade) => openBakery(grade),
  bakeFive: (grade) => startBaking(grade),
  bun: tapBun,
  slot: tapSlot,
});
const workshopView = createWorkshopView($("workshoppage"), { buildFive: () => startBuilding(), part: tapWorkshopPart });
const millView = createMillView($("millpage"), { turn: (wheel) => turnWheel(wheel), pick: pickSack });
const world3d = createWorld3dScreen(
  { stage: $("stage3d"), canvas: $("canvas3d") as HTMLCanvasElement },
  { stick: $("stick"), knob: $("knob"), jump: $("jump"), swing: $("swing"), grab: $("grab"), shield: $("shield") },
  sound,
  (screen) => openFrom3d(screen),
  () => window.matchMedia("(prefers-reduced-motion:reduce)").matches,
  () => progress,
  (result) => keep({ ...progress, fun3d: addFairRound(progress.fun3d, result) }),
);
const arcade = createArcade(
  $("arcade-name"),
  $("arcade-gems"),
  $("arcadepage"),
  {
    fun: () => progress.fun3d,
    keep: (fun3d) => keep({ ...progress, fun3d }),
    gems: world3d.gems,
    pay: world3d.pay,
    calm: () => window.matchMedia("(prefers-reduced-motion:reduce)").matches,
  },
  {
    paddle: (e) => sound.play({ name: paddleCue(e) }),
    claw: (e) => sound.play({ name: clawCue(e) }),
    hockey: (e) => sound.play({ name: hockeyCue(e) }),
  },
);
const view = createRoomView({ grid: $("grid"), hud: $("hud"), clock: $("clock"), best: $("best"), rule: $("rule"), message: $("msg"), lantern: $("fight-lantern") }, tap, drawLeo);

/** Leo in the gear he uses, as an SVG string. */
function drawLeo(): string {
  return leoSvg(progress.gear.using);
}

/** The kanji coins earned so far, spent ones included: one for each mastered kanji. */
function coinsEarned(): number {
  return masteredCount(progress.kanji, taughtReadings);
}

/** Draw the sound and music icons, crossed out when that sound is off. */
function showSoundSettings() {
  showSoundIcon($("sfx"), SPEAKER_ICON, strings.soundEffects, soundSettings.effects);
  showSoundIcon($("bgm"), NOTE_ICON, strings.music, soundSettings.music);
}

function toggleSound(key: keyof SoundSettings) {
  soundSettings = { ...soundSettings, [key]: !soundSettings[key] };
  saveSoundSettings(storage, soundSettings);
  sound.set(soundSettings);
  sound.play({ name: "select" });
  showSoundSettings();
}

/** Give the page a place's look (styles.css keys on data-area; a region's
 *  place shares its id), or the usual look with null. */
function setArea(placeId: string | null) {
  document.body.dataset.area = placeId ?? "";
}

/** Tint the Ink King for a phase of his fight (styles.css keys on
 *  data-phase), or not at all with null. */
function setPhase(next: Region | null) {
  phase = next;
  document.body.dataset.phase = next?.id ?? "";
}

function showScene(next: Scene) {
  scene = next;
  panel.hide();
  clearTimeout(dojoTimer);
  clearTimeout(millTimer);
  millRound = null;
  clearTimeout(bakeryTimer);
  bakeryRound = null;
  clearTimeout(workshopTimer);
  workshopRound = null;
  $("book").hidden = next !== "book";
  $("shop").hidden = next !== "shop";
  $("mill").hidden = next !== "mill";
  $("bakery").hidden = next !== "bakery";
  $("workshop").hidden = next !== "workshop";
  if (next !== "room") {
    dojo = null;
    munchRound = null;
    setArea(null);
    setPhase(null);
  }
  $("title").hidden = next !== "title";
  $("quit").hidden = next !== "room" && next !== "world3d";
  setPaused(false);
  $("world").hidden = next !== "world";
  $("map").hidden = next !== "map";
  $("village").hidden = next !== "village";
  $("pause").hidden = !(next === "room" && !isCalm() && route.kind === "free");
  $("dojo-count").hidden = !(next === "room" && isCalm());
  $("clock").parentElement!.hidden = isCalm();
  $("room").hidden = next !== "room";
  $("world3d").hidden = next !== "world3d";
  if (next !== "world3d") world3d.close();
  $("arcade").hidden = next !== "arcade";
  if (next !== "arcade") arcade.close();
}

/** The title page. Its music begins with the first key or tap, like all sound. */
function openTitle() {
  setFrom3d(false);
  showScene("title");
  sound.music("map");
}

/** Open the world map, with keyboard focus on a place to start from. */
function openWorld(focus?: string) {
  setFrom3d(false);
  showScene("world");
  sound.music("map");
  sound.play({ name: "select" });
  overworldView.render(overworld, progress.cleared, progress.records, celebrateFrom, focus);
  gradePicker.show(grades, progress.inkKingGrades);
  celebrateFrom = undefined;
}

/** Whether the building Leo is in was entered from the 3D world, so that is
 *  where leaving it goes. */
let from3d = false;

function setFrom3d(on: boolean) {
  from3d = on;
  for (const id of ["mill-village", "bakery-village", "workshop-village"]) $(id).innerHTML = inline(leaveLabel());
}

function leaveLabel(): Bilingual {
  return from3d ? strings.world3d : strings.village;
}

/** Leave a building for where he came from: the Village, or the 3D world. */
function leaveBuilding(kind: BuildingKind) {
  if (from3d) openWorld3d();
  else openVillage(kind);
}

/** Open one of the games that Leo can walk up to in the 3D world. Screens
 *  not listed can't be opened yet. */
const SCREENS_3D: Partial<Record<ScreenId, () => void>> = {
  bakery: () => openBakery(),
  workshop: () => openWorkshop(),
  book: () => openBook(),
  mill: () => openMill(),
  munch: () => startMunch(),
  paddle: () => openArcade("paddle"),
  claw: () => openArcade("claw"),
  hockey: () => openArcade("hockey"),
};

function openFrom3d(screen: ScreenId) {
  const open = SCREENS_3D[screen];
  if (!open) return;
  setFrom3d(true);
  open();
}

/** Open one of the games on the arcade's machines. */
function openArcade(game: ArcadeGameId) {
  showScene("arcade");
  setArea(game);
  sound.play({ name: "select" });
  arcade.open(game, clock.now());
}

/** Walk around the 3D world, or say why not if this device can't draw it. */
function openWorld3d() {
  showScene("world3d");
  setArea("world3d");
  // A long shelf or book may have been scrolled down.
  window.scrollTo(0, 0);
  sound.play({ name: "select" });
  const works = world3d.open(clock.now());
  $("stage3d").hidden = !works;
  $("help3d").hidden = !works;
  $("no3d").hidden = works;
  // The 3D world has its own music.
  if (works) return;
  sound.music("map");
  $("no3d-title").focus();
}

/** Back to the title page from the 3D world, with focus on the way in. */
function closeWorld3d() {
  openTitle();
  $("enter3d").focus();
}

/** Open the Kanji School, where the Kanji Book is, at the lowest selected grade. */
function openBook() {
  showScene("book");
  setArea("dojo");
  sound.music("map");
  sound.play({ name: "select" });
  keep(enterDojo(progress));
  bookView.render(progress.kanji, Math.min(...grades));
  $("bookpage").querySelector<HTMLElement>("[aria-pressed=true]")?.focus();
}

/** Back to the book from the Dojo, on the grade and kanji being practised. */
function closeDojo() {
  if (!dojo) return;
  const { grade, kanji } = dojo;
  showScene("book");
  setArea("dojo");
  sound.music("map");
  keep(enterDojo(progress));
  bookView.render(progress.kanji, grade, kanji.length === 1 ? kanji[0] : undefined);
}

function startDojo(grade: number, kanji: readonly string[]) {
  dojo = newDojoRound(grade, kanji, progress.kanji);
  route = { kind: "free" };
  subject = "kanji";
  showScene("room");
  setArea(null);
  view.showLantern(null);
  view.showBest(null);
  showDojoBoard();
  sound.music(trackFor("room", null));
  sound.play({ name: "start" });
}

/** Put up the board for the round's current kanji. */
function showDojoBoard() {
  if (!dojo) return;
  const kanji = dojo.kanji[dojo.index];
  room = dojoRoom(dojo.grade, kanji, progress.kanji[kanji]?.lit ?? [], sizeOf(dojoConfig.board), rng);
  view.showRoom(room.rule, "d", null, dojoConfig.board);
  state = createRoom(room, clock.now(), dojoConfig);
  view.render(state);
  $("dojo-count").innerHTML = inline(strings.dojoCount(dojo.index + 1, dojo.kanji.length));
}

/** A Dojo step: credit right readings, and go on once the board is clear. */
function dojoStep(previous: RoomState, events: Parameters<typeof cuesFor>[0]) {
  const round = dojo!;
  const result = creditDojo(round, progress.kanji, events, dayOf(new Date()));
  dojo = result.round;
  if (result.book !== progress.kanji) {
    const kanji = round.kanji[round.index];
    const readings = taughtReadings(kanji);
    const mastered =
      kanjiStars(progress.kanji, kanji, readings) < MAX_STARS && kanjiStars(result.book, kanji, readings) === MAX_STARS;
    // A mastered kanji glows in the book, like one just found.
    keep(addBookNews({ ...progress, kanji: result.book }, mastered ? [kanji] : []));
  }
  showCalmStep(previous, events);
  if (state.over && !previous.over) dojoTimer = setTimeout(nextDojoBoard, DOJO_NEXT_MS);
}

/** Say, draw and sound a step in a room with no monster. */
function showCalmStep(previous: RoomState, events: Parameters<typeof cuesFor>[0]) {
  const message = messageFor(events, { explainWrong: room.explainWrong, bossDefeated: undefined });
  if (message?.length) view.say(toneFor(events) ?? "news", ...message);
  view.update(previous, state, events);
  const cues = cuesFor(events, { swordStreak: state.config.swordStreak, moved: state.player !== previous.player });
  for (const cue of cues) sound.play(cue);
}

function nextDojoBoard() {
  if (!dojo) return;
  if (dojo.index + 1 < dojo.kanji.length) {
    dojo = { ...dojo, index: dojo.index + 1, missed: false };
    return showDojoBoard();
  }
  const { grade, kanji, before } = dojo;
  const now = kanji.map((k) => ({ kanji: k, stars: kanjiStars(progress.kanji, k, taughtReadings(k)) }));
  const cards = now.filter((c, i) => c.stars > before[i]);
  const mastered = cards.filter((c) => c.stars === MAX_STARS).map((c) => c.kanji);
  const gained = now.reduce((sum, c, i) => sum + c.stars - before[i], 0);
  const again =
    kanji.length === 1
      ? { label: strings.playAgain, onPress: () => startDojo(grade, kanji) }
      : {
          label: strings.practiceTen,
          onPress: () =>
            startDojo(grade, weakest(progress.kanji, bookKanji(grade), taughtReadings, dayOf(new Date()), DOJO_ROUND, rng)),
        };
  sound.music(null);
  panel.show({
    won: true,
    title: strings.dojoDone,
    lines: [
      strings.newStars(gained),
      ...(mastered.length ? [strings.newMastered(mastered.join(" ")), strings.coinsEarned(mastered.length)] : []),
      ...(now.some((c) => c.stars === 2) ? [strings.comeBack] : []),
    ],
    cards,
    chime: mastered.length ? { afterMs: 600, play: () => sound.play({ name: "newInBook" }) } : undefined,
    buttons: [
      again,
      { label: strings.backToBook, onPress: closeDojo },
      from3d ? { label: strings.world3d, onPress: openWorld3d } : { label: strings.world, onPress: () => openWorld() },
    ],
  });
}

/** Play five boards of Number Munch, in the 3D world's desert. */
function startMunch() {
  munchRound = newMunchRound(grades, rng);
  route = { kind: "free" };
  subject = "math";
  showScene("room");
  setArea(null);
  window.scrollTo(0, 0);
  view.showLantern(null);
  view.showBest(null);
  showMunchBoard();
  sound.music(trackFor("room", null));
  sound.play({ name: "start" });
}

function showMunchBoard() {
  if (!munchRound) return;
  room = currentBoard(munchRound);
  view.showRoom(room.rule, GRID_STYLE.math, null, munchConfig.board);
  state = createRoom(room, clock.now(), munchConfig);
  view.render(state);
  $("dojo-count").innerHTML = inline(desertText.munchCount(munchRound.at + 1, MUNCH_BOARDS));
}

function munchStep(previous: RoomState, events: Parameters<typeof cuesFor>[0]) {
  munchRound = munched(munchRound!, events);
  showCalmStep(previous, events);
  if (state.over && !previous.over) dojoTimer = setTimeout(nextMunchBoard, DOJO_NEXT_MS);
}

function nextMunchBoard() {
  if (!munchRound) return;
  if (!isLastBoard(munchRound)) {
    munchRound = nextBoard(munchRound);
    return showMunchBoard();
  }
  sound.music(null);
  panel.show({
    won: true,
    title: desertText.munchDone,
    lines: [desertText.munchClean(cleanBoards(munchRound), MUNCH_BOARDS)],
    answers: [...munchRound.answers],
    buttons: [
      { label: strings.playAgain, onPress: startMunch },
      { label: strings.world3d, onPress: openWorld3d },
    ],
  });
}

function enterPlace(place: Place) {
  if (!canEnterPlace(place, progress.cleared)) return;
  if (place.kind === "final") {
    // The final area is the Ink King alone, with no room path.
    route = { kind: "final" };
    showScene("room");
    start();
    return;
  }
  if (place.kind === "village") return openVillage();
  if (place.kind !== "region") return;
  mapRegion = place.region;
  openMap();
}

/** Open the village, with keyboard focus on one of its buildings. */
function openVillage(focus: BuildingKind = "dojo") {
  setFrom3d(false);
  celebrateFrom = undefined;
  showScene("village");
  sound.music("map");
  sound.play({ name: "select" });
  villageView.render(village, drawLeo(), focus, progress.dojoNews);
}

function enterBuilding(building: Building) {
  if (building.kind === "dojo") openBook();
  if (building.kind === "shop") openShop();
  if (building.kind === "mill") openMill();
  if (building.kind === "bakery") openBakery();
  if (building.kind === "workshop") openWorkshop();
}

/** The kanji the workshop builds: those of the selected grades, or with
 *  none there, every one up to the highest selected grade. */
function workshopBuilds() {
  const chosen = buildsFor(grades);
  return chosen.length ? chosen : buildsFor(ALL_GRADES.filter((g) => g <= Math.max(...grades)));
}

/** Open the workshop's shelf. */
function openWorkshop() {
  showWorkshop();
  $("workshop-shelf").hidden = true;
  sound.play({ name: "select" });
  workshopView.showShelf(workshopBuilds(), progress.built);
}

function showWorkshop() {
  showScene("workshop");
  setArea("workshop");
  sound.music("map");
  window.scrollTo(0, 0);
}

/** A plan as the workshop draws it. */
const onPlan = (round: WorkshopRound): PlanShown => ({
  build: currentBuild(round),
  n: round.at + 1,
  total: round.plans.length,
  bench: round.bench,
  filled: round.filled,
  glow: glowingPart(round),
});

/** Start five plans. */
function startBuilding() {
  showWorkshop();
  $("workshop-shelf").hidden = false;
  sound.play({ name: "start" });
  workshopRound = newWorkshopRound(workshopBuilds(), progress.built, rng);
  workshopView.showPlan(onPlan(workshopRound));
}

function tapWorkshopPart(part: string) {
  if (!workshopRound) return;
  const { round, result } = tapPart(workshopRound, part);
  if (result === "ignored") return;
  workshopRound = round;
  if (result === "wrong") {
    sound.play({ name: "wrong" });
    return workshopView.wrong(onPlan(round), part);
  }
  if (result === "fit") {
    sound.play({ name: "select" });
    return workshopView.fitted(onPlan(round));
  }
  sound.play({ name: "hammer" });
  // Saved at once, so leaving before the panel opens keeps it.
  keep(recordBuilt(progress, currentBuild(round).kanji, round.results.at(-1)!));
  workshopView.fitted(onPlan(round));
  workshopView.built(onPlan(round));
  workshopTimer = setTimeout(() => {
    if (isBuildingFinished(round)) return showWorkshopEnd(round);
    workshopRound = nextPlan(round, rng);
    workshopView.showPlan(onPlan(workshopRound));
  }, WORKSHOP_NEXT_MS);
}

/** Open the panel after the last plan of a round. */
function showWorkshopEnd(round: WorkshopRound) {
  const munched = round.plans.map((b, i) => ({
    cell: b.kanji,
    right: round.results[i] === "golden",
    note: `${formula(b)}, ${b.reading}: ${b.en}`,
  }));
  panel.show({
    won: true,
    title: strings.kanjiDone,
    lines: [round.results.every((r) => r === "golden") ? strings.noWrongParts : strings.goldenBuildHow],
    answers: [{ rule: strings.todaysKanji, munched, left: [] }],
    buttons: [
      { label: strings.buildFive, onPress: startBuilding },
      { label: strings.shelf, onPress: openWorkshop },
      { label: leaveLabel(), onPress: () => leaveBuilding("workshop") },
    ],
  });
}

/** Open the bakery's shelf of a grade's loaves: the one asked for, or the
 *  one the selected grades start from. */
function openBakery(grade = bakeryGrade(grades, wordGrades)) {
  showBakery();
  $("bakery-shelf").hidden = true;
  sound.play({ name: "select" });
  const words = wordsByGrade[grade];
  bakeryView.showShelf(wordGrades, grade, words, progress.words, allLoavesGolden(words, progress.words));
}

function showBakery() {
  showScene("bakery");
  setArea("bakery");
  sound.music("map");
  window.scrollTo(0, 0);
}

/** An order as the bakery draws it. */
const onOrder = (round: BakeryRound): OrderShown => ({
  word: currentWord(round),
  n: round.at + 1,
  total: round.orders.length,
  tray: round.tray,
  placed: round.placed,
  helped: round.helped,
});

/** Start five orders from a grade. */
function startBaking(grade: number) {
  showBakery();
  $("bakery-shelf").hidden = false;
  sound.play({ name: "start" });
  loavesBefore = progress.words;
  bakeryRound = newBakeryRound(grade, progress.words, rng);
  bakeryView.showOrder(onOrder(bakeryRound));
}

/** Whether the bakery is waiting on the oven or a fresh loaf. */
const ovenBusy = () => !bakeryRound || bakeryRound.baked || isFull(bakeryRound);

function tapBun(bun: string) {
  if (ovenBusy()) return;
  const round = placeBun(bakeryRound!, bun);
  if (round === bakeryRound) return;
  bakeryRound = round;
  sound.play({ name: "select" });
  bakeryView.update(onOrder(round));
  if (isFull(round)) bakeryTimer = setTimeout(bakeBuns, BAKE_MS);
}

function tapSlot(place: number) {
  if (ovenBusy()) return;
  const round = takeBack(bakeryRound!, place);
  if (round === bakeryRound) return;
  bakeryRound = round;
  sound.play({ name: "select" });
  bakeryView.update(onOrder(round));
}

/** What the bubble says after buns that are not the word, and then that
 *  the first bun was placed, when it just was. */
function missMessage(result: BakeResult, helpedNow: boolean): Bilingual {
  const said =
    result.kind === "swapped"
      ? strings.swapBuns
      : result.kind === "other"
        ? strings.otherWord(result.word.word, wordReading(result.word), result.word.en, result.swapped)
        : strings.notThatWord;
  if (!helpedNow) return said;
  const help = strings.firstBunHelp;
  return { en: concat(said.en, text` `, help.en), ja: concat(said.ja, help.ja) };
}

function bakeBuns() {
  if (!bakeryRound) return;
  const wasHelped = bakeryRound.helped;
  const { round, result } = bake(bakeryRound);
  bakeryRound = round;
  if (result.kind !== "right") {
    sound.play({ name: "wrong" });
    // The help is said once, when it comes.
    return bakeryView.missed(onOrder(round), missMessage(result, round.helped && !wasHelped));
  }
  sound.play({ name: "bake" });
  // Saved at once, so leaving before the panel opens keeps it.
  keep(recordWord(progress, currentWord(round).word, round.results.at(-1)!));
  bakeryView.baked(onOrder(round));
  bakeryTimer = setTimeout(() => {
    if (isBakingFinished(round)) return showBakeryEnd(round);
    bakeryRound = nextOrder(round, rng);
    bakeryView.showOrder(onOrder(bakeryRound));
  }, BAKERY_NEXT_MS);
}

/** Open the panel after the last order of a round. */
function showBakeryEnd(round: BakeryRound) {
  const words = wordsByGrade[round.grade];
  const sealed = allLoavesGolden(words, progress.words) && !allLoavesGolden(words, loavesBefore);
  const allFirstTry = round.results.every((r) => r === "golden");
  const munched = round.orders.map((w, i) => ({
    cell: w.word,
    right: round.results[i] === "golden",
    note: `${wordReading(w)}: ${w.en}`,
  }));
  panel.show({
    won: true,
    title: strings.ordersDone,
    lines: [allFirstTry ? strings.everyLoafFirstTry : strings.goldenHow, ...(sealed ? [strings.bakerySeal(round.grade)] : [])],
    answers: [{ rule: strings.todaysOrders, munched, left: [] }],
    buttons: [
      { label: strings.bakeFive, onPress: () => startBaking(round.grade) },
      { label: strings.shelf, onPress: () => openBakery(round.grade) },
      { label: leaveLabel(), onPress: () => leaveBuilding("bakery") },
    ],
  });
}

/** Open the village's gear shop. */
function openShop() {
  showScene("shop");
  setArea("shop");
  sound.music("map");
  sound.play({ name: "select" });
  shopView.render(progress.gear, coinsEarned());
}

/** A round as the mill draws it. */
const onWheel = (round: MillRound): WheelShown => ({
  wheel: round.wheel,
  paddle: currentPaddle(round),
  lit: litPaddles(round),
  sacks: round.sacks,
  solved: round.solved,
});

/** Open the mill's page of wheels, with keyboard focus on the one with id
 *  `focus`, or the first. */
function openMill(focus?: string) {
  showMill();
  $("mill-wheels").hidden = true;
  sound.play({ name: "select" });
  const shown = wheelsFor(grades);
  const sealed = WHEEL_KINDS.filter((kind) => allGolden(shown, kind, progress.wheels));
  millView.showWheels(shown, progress.wheels, sealed, focus);
}

function showMill() {
  showScene("mill");
  setArea("mill");
  sound.music("map");
  window.scrollTo(0, 0);
}

/** Turn one of the mill's wheels, carrying on where it was left unless
 *  `afresh`. */
function turnWheel(wheel: Wheel, afresh = false) {
  showMill();
  $("mill-wheels").hidden = false;
  sound.play({ name: "start" });
  const left = afresh ? undefined : millRounds.get(wheel.id);
  // It may have been left just after an answer.
  const round = left ? nextFact(left, rng) : newMillRound(wheel, rng);
  keepRound(round);
  millView.openWheel(onWheel(round));
}

function keepRound(round: MillRound) {
  millRound = round;
  millRounds.set(round.wheel.id, round);
}

/** Try a sack for the question on the wheel. */
function pickSack(sack: number) {
  if (!millRound || millRound.solved) return;
  const round = tapSack(millRound, sack);
  keepRound(round);
  if (!round.solved) {
    sound.play({ name: "wrong" });
    return millView.picked(onWheel(round), sack, wrongSack(round.wheel, currentPaddle(round), sack));
  }
  sound.play({ name: "yum" });
  const lit = litPaddles(round).includes(currentPaddle(round));
  millView.picked(onWheel(round), sack, lit ? strings.rightSack : strings.backLater);
  if (!isFinished(round)) {
    millTimer = setTimeout(() => {
      const next = nextFact(round, rng);
      keepRound(next);
      millView.ask(onWheel(next));
    }, MILL_NEXT_MS);
    return;
  }
  // Saved at once, so leaving before the panel opens keeps it.
  millRounds.delete(round.wheel.id);
  const before = progress.wheels;
  keep(recordWheel(progress, round.wheel.id, isGolden(round) ? "golden" : "finished"));
  millTimer = setTimeout(() => {
    millView.spin();
    sound.play({ name: "splash" });
    millTimer = setTimeout(() => showWheelEnd(round, before), SPIN_MS);
  }, MILL_NEXT_MS);
}

/** Open the panel over a finished wheel. `before` is how the wheels stood
 *  until then. */
function showWheelEnd(round: MillRound, before: Progress["wheels"]) {
  const { wheel } = round;
  const shown = wheelsFor(grades);
  const text = KIND_TEXT[wheel.kind];
  const sealed = allGolden(shown, wheel.kind, progress.wheels) && !allGolden(shown, wheel.kind, before);
  const golden = isGolden(round);
  const munched = paddleNumbers(wheel).map((n) => {
    const { ask, makes } = fact(wheel, n);
    return { cell: ask, right: !missedPaddles(round).includes(n), note: makes };
  });
  panel.show({
    won: true,
    title: golden ? strings.wheelDoneGolden : strings.wheelDone,
    lines: [
      golden ? strings.everyFirstRight : progress.wheels[wheel.id] === "golden" ? strings.stillGolden : strings.howToGolden,
      ...(sealed ? [text.seal] : []),
    ],
    answers: [{ rule: text.name(wheel.of), munched, left: [] }],
    buttons: [
      { label: strings.nextWheel, onPress: () => turnWheel(nextWheel(wheelsFor(grades), progress.wheels, wheel.id, rng)) },
      { label: strings.spinAgain, onPress: () => turnWheel(wheel, true) },
      { label: strings.wheels, onPress: () => openMill(wheel.id) },
    ],
  });
}

function openMap() {
  celebrateFrom = undefined;
  showScene("map");
  setArea(mapRegion.id);
  sound.music("map");
  sound.play({ name: "select" });
  mapView.render(mapRegion, progress.cleared, progress.records);
}

/** Play a room or the boss on a region's map. Returns false, doing nothing,
 *  if it is not open. */
function enterMapRoom(region: Region, roomId: string): boolean {
  if (!canEnter(region, progress.cleared, roomId)) return false;
  if (roomId === region.boss.id) {
    route = { kind: "boss", region };
  } else {
    const mapRoom = findRoom(region, roomId);
    if (!mapRoom) return false;
    route = { kind: "map", region, roomId };
    subject = mapRoom.subject;
  }
  showScene("room");
  start();
  return true;
}

function freePlay(newSubject: Subject) {
  route = { kind: "free" };
  subject = newSubject;
  showScene("room");
  start();
}

/** The region being played, or null in free play and the final area. */
function routeRegion(): Region | null {
  return route.kind === "map" || route.kind === "boss" ? route.region : null;
}

/** Whether the room is a boss fight: a region's boss or the Ink King. */
const isBossFight = () => route.kind === "boss" || route.kind === "final";

/** The question waves of the boss being fought. */
function bossWaves() {
  return route.kind === "boss" ? route.region.boss : finalBoss;
}

function start() {
  celebrateFrom = undefined;
  panel.hide();
  const bossRegion = route.kind === "boss" ? route.region : null;
  const boss = isBossFight();
  if (boss) {
    wave = 0;
    subject = bossWave(bossWaves(), wave);
  }
  const region = routeRegion();
  const regionId = region?.id ?? null;
  const hearts = heartsFor(regions, progress.cleared);
  // The Ink King always takes the same number of hits.
  const bossHp = bossRegion ? bossHpFor(regions, progress.cleared, bossRegion) : finalBoss.hp;
  const base = boss ? { ...bossConfig, bossHp } : defaultConfig;
  // The Ink King starts in the furthest phase reached, with its twist and
  // the earlier phases' hits done.
  const hpLeft = route.kind === "final" ? phaseStartHp(phaseReached) : bossHp;
  continued = hpLeft < bossHp;
  setPhase(route.kind === "final" ? finalPhase(hpLeft) : null);
  const config = withTwist({ ...base, hearts }, phase ?? region, rng);
  room = newQuestion(config);
  answers = askQuestion([], room);
  found = [];
  // The final area has its own look: an ink-stained library.
  setArea(route.kind === "final" ? "final" : regionId);
  view.showRoom(room.rule, GRID_STYLE[subject], route.kind === "final" ? "final" : regionId, config.board);
  state = { ...createRoom(room, clock.now(), config), bossHp: boss ? hpLeft : null };
  // A boss room skips the region's hint, as its rooms have already given
  // it, but the Ink King continued in a later phase says his twist's.
  const hint = boss ? continued && phase && regionText(phase.id).twistHint : region && regionText(region.id).twistHint;
  const intro = route.kind === "final" ? strings.inkKingIntro : boss ? strings.bossIntro : strings.ready;
  view.say("news", intro, ...(hint ? [hint] : []));
  view.render(state);
  showTime();
  const id = roomId();
  view.showBest(id === null ? null : (progress.records[id]?.best ?? null));
  // A continued fight starts with its finished phases' panes already lit.
  showFightLantern(hpLeft, hpLeft);
  // Each phase of the Ink King's fight has its own music.
  sound.music(phase ? phaseTrackFor(phase.id) : trackFor(boss ? "boss" : "room", regionId));
  sound.play({ name: "start" });
}

function dispatch(action: Action) {
  if (scene !== "room" || paused) return;
  const result = step(state, action, clock.now(), rng);
  if (result.state === state) return;
  const previous = state;
  state = result.state;
  if (dojo) return dojoStep(previous, result.events);
  if (munchRound) return munchStep(previous, result.events);
  if (subject === "kanji") findKanji(result.events);
  // Before a new wave replaces the question these munches answered.
  answers = recordMunches(answers, result.events, room);
  const phaseNews = needsNewQuestion(result.events) ? nextWave() : [];
  const message = messageFor(result.events, { explainWrong: room.explainWrong, bossDefeated: bossDefeated() });
  const won = result.events.some((e) => e.type === "roomClear" || e.type === "bossDefeated");
  const { news, score, firstClear } = won ? recordWin() : { news: [], score: undefined, firstClear: false };
  // A win's news goes on the panel, so the message line keeps to the event.
  // A new phase's hint needs time to be read, like other news.
  const said = [...(message ?? []), ...phaseNews];
  if (said.length) view.say(phaseNews.length ? "news" : (toneFor(result.events) ?? "news"), ...said);
  view.update(previous, state, result.events);
  if (state.bossHp !== previous.bossHp) showFightLantern(state.bossHp ?? 0, previous.bossHp ?? 0);
  const cues = cuesFor(result.events, {
    swordStreak: state.config.swordStreak,
    moved: state.player !== previous.player,
    paneLitAt: route.kind === "final" ? phaseEnds() : undefined,
    newInBook: found.length > 0,
  });
  // The panel rings the Kanji Book's chime, after its stars and the end's tune.
  const chime = cues.find((c) => c.name === "newInBook");
  if (state.over) {
    sound.music(null);
    showEnd(won, won ? news : (message ?? []), score, firstClear, chime);
  }
  for (const cue of cues) if (cue !== chime) sound.play(cue);
}

/** A kanji munched correctly in any room is found in the Kanji Book. Saved
 *  at once, so quitting the room keeps it. */
function findKanji(events: Parameters<typeof cuesFor>[0]) {
  const result = recordFound(progress, events);
  keep(result.progress);
  found.push(...result.found);
}

/** Save the progress if it changed. */
function keep(next: Progress) {
  if (next === progress) return;
  progress = next;
  saveProgress(storage, progress);
}

/** A new question of the current subject, laid out for a room with this
 *  config, that this world has not asked yet. */
function newQuestion(config: GameConfig): RoomContent {
  const world = route.kind === "free" || route.kind === "final" ? route.kind : route.region.id;
  const content = newContent[subject](config, asked.get(world) ?? []);
  asked.set(world, remember(asked.get(world) ?? [], content.key));
  return content;
}

/** Show the lantern of the Ink King's fight with `hpLeft` hits left, a pane
 *  in each finished phase's colour, celebrating the panes lit since
 *  `hpBefore`. Other rooms have no lantern. */
function showFightLantern(hpLeft: number, hpBefore: number) {
  if (route.kind !== "final") return view.showLantern(null);
  const before = fightLantern(hpBefore);
  view.showLantern(
    fightLantern(hpLeft).map(({ phase, lit }, i) => ({ lit, fresh: lit && !before[i].lit, tint: phase.id })),
  );
}

/** A boss room ran out of correct answers or took a hit: put the next
 *  wave's question up, and move the Ink King on to his next phase if that
 *  hit ended one. Returns what to tell the player about a new phase. */
function nextWave(): Bilingual[] {
  if (!isBossFight()) return [];
  wave++;
  subject = bossWave(bossWaves(), wave);
  room = newQuestion(state.config);
  answers = askQuestion(answers, room);
  state = refillBoard(state, room);
  view.showQuestion(room.rule, GRID_STYLE[subject]);
  return route.kind === "final" ? nextPhase() : [];
}

/** Start the phase the Ink King's hits left call for, if it is a new one:
 *  its twist replaces the last, placed around where Leo and the monster
 *  stand, and its tint goes on him. Returns the new twist's hint. */
function nextPhase(): Bilingual[] {
  const next = finalPhase(state.bossHp ?? 0);
  if (next === phase) return [];
  setPhase(next);
  phaseReached = next;
  sound.music(phaseTrackFor(next.id));
  state = changeTwist(state, phaseTwist(next, state, rng), clock.now());
  const hint = regionText(next.id).twistHint;
  return hint ? [hint] : [];
}

/** The id of the map room or boss being played, or null in free play. */
function roomId(): string | null {
  switch (route.kind) {
    case "free":
      return null;
    case "final":
      return finalBoss.id;
    case "boss":
      return route.region.boss.id;
    case "map":
      return route.roomId;
  }
}

/** What to say when the boss being fought is beaten, or undefined when the
 *  room has no boss. */
function bossDefeated(): Bilingual | undefined {
  if (route.kind === "final") return strings.inkKingDefeated;
  return route.kind === "boss" ? regionText(route.region.id).bossDefeated : undefined;
}

/** Save a won map room or boss: cleared, with its stars and time, except
 *  that an Ink King fight continued from a later phase saves only cleared
 *  and shows no score. Returns how it went, and what to tell the player about the map, or about the
 *  heart container, lantern piece and places opened by a first boss win.
 *  Free play saves nothing. */
function recordWin(): { news: Bilingual[]; score?: Score; firstClear: boolean } {
  const id = roomId();
  if (id === null) return { news: [], firstClear: false };
  // Beating the Ink King means the next fight starts from the beginning.
  if (route.kind === "final") phaseReached = finalPhases[0];
  const before = progress;
  // A fight continued from a later phase counts for no stars or time.
  const run = continued ? null : { stars: stars(state), seconds: wholeSeconds(roomTime(state, clock.now())) };
  const result = recordWinIn(progress, id, run);
  // Every grade selected for an Ink King win gets a lantern on the world map.
  progress = route.kind === "final" ? recordInkKingWin(result.progress, grades) : result.progress;
  saveProgress(storage, progress);
  const firstClear = !before.cleared.includes(id);
  const news = firstClear ? clearNews(before.cleared) : [];
  return { news, score: run ? { ...run, newBest: result.newBest } : undefined, firstClear };
}

/** What a first clear opened, given what was cleared before it: the map's
 *  next room or boss, or a boss win's heart container, lantern piece and
 *  places. A boss win also has the world map celebrate them. */
function clearNews(before: readonly string[]): Bilingual[] {
  if (route.kind === "free") return [];
  if (route.kind === "boss" || route.kind === "final") {
    celebrateFrom = before;
    const hearts = heartGained(regions, before, progress.cleared);
    const pieces = pieceGained(overworld, before, progress.cleared);
    return [
      ...(hearts ? [strings.heartGained(hearts)] : []),
      ...(pieces ? [strings.pieceGained(pieces.found, pieces.total)] : []),
      ...placesOpenedMessages(placesOpened(overworld, before, progress.cleared)),
    ];
  }
  return [mapNewsMessage(mapNews(route.region, progress.cleared), regionText(route.region.id))];
}

/** Open the panel over a room that has just ended. `lines` say what the win
 *  earned, or what went wrong; any kanji new in the Kanji Book are named
 *  after them, with their `chime`. */
function showEnd(won: boolean, lines: Bilingual[], score?: Score, firstClear = false, chime?: Cue) {
  // Beating the Ink King plays his ending in the panel, which can be skipped
  // once it has been seen.
  const ending = won && route.kind === "final" ? { skippable: !firstClear } : undefined;
  const title = !won ? strings.ohNo : ending ? strings.youDidIt : (bossDefeated() ?? strings.roomClear);
  const next = nextRoute(route);
  const bossShut = next !== "world" && next.kind === "boss" && !canEnter(next.region, progress.cleared, next.region.boss.id);
  // A boss that isn't built yet can't be fought: Next leads back to the map.
  const nextLabel =
    next === "world" ? strings.world : bossShut ? strings.map : next.kind === "boss" ? strings.toBoss : strings.nextRoom;
  const buttons: Record<EndChoice, { label: Bilingual; onPress(): void }> = {
    next: { label: nextLabel, onPress: goNext },
    again: { label: won ? strings.playAgain : strings.tryAgain, onPress: start },
    map: { label: strings.map, onPress: openMap },
    world: { label: strings.world, onPress: () => openWorld() },
  };
  panel.show({
    won,
    title,
    lines: [...lines, ...(found.length ? [strings.newInBook(found.join(" "))] : [])],
    buttons: endChoices(route, won).map((c) => buttons[c]),
    score,
    // After a loss, also show the right answers still on the board.
    answers: won ? answers : withLeft(answers, state.cells, room),
    onStar: (n) => sound.play({ name: "star", level: n }),
    onNewBest: () => sound.play({ name: "newBest" }),
    chime: chime && { afterMs: chime.afterMs ?? 0, play: () => sound.play(chime) },
    ending,
  });
}

/** Go on from a won room: the next room, the boss, the world map, or another
 *  free-play room. A boss that can't be fought yet leads back to the map. */
function goNext() {
  const next = nextRoute(route);
  if (next === "world") return openWorld();
  if (next.kind === "free" || next.kind === "final") return start();
  const id = next.kind === "boss" ? next.region.boss.id : next.roomId;
  if (!enterMapRoom(next.region, id)) openMap();
}

/** Show the room's clock, which runs from Leo's first move or munch. */
function showTime() {
  view.showTime(wholeSeconds(roomTime(state, clock.now())));
}

const munch = () => dispatch({ type: "munch" });

/** Tapping a square walks there; tapping your own square stops walking and munches. */
function tap(cell: number) {
  if (state.over) return;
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

// While paused the keys are left alone, so Space or Enter presses Resume.
bindKeyboard(window, dispatch, () => scene === "room" && !panel.isOpen() && !paused);
window.addEventListener("keydown", (e) => {
  if (scene !== "title" || (e.key !== " " && e.key !== "Enter")) return;
  // A button with focus is pressed instead, such as the 3D world's.
  if (e.target instanceof HTMLButtonElement) return;
  e.preventDefault();
  openWorld();
});
onButton("start", () => openWorld());
onButton("mk", () => freePlay("kanji"));
onButton("mm", () => freePlay("math"));
// Free play and the final area have no region map, so quitting them leads
// back to the overworld.
onButton("quit", () => (scene === "world3d" ? closeWorld3d() : dojo ? closeDojo() : munchRound ? openWorld3d() : route.kind === "free" || route.kind === "final" ? openWorld() : openMap()));
onButton("toworld", () => openWorld());
onButton("totitle", openTitle);
onButton("enter3d", openWorld3d);
onButton("no3d-title", closeWorld3d);
onButton("arcade-back", openWorld3d);
onButton("shop-village", () => openVillage("shop"));
onButton("mill-wheels", () => openMill(millRound?.wheel.id));
onButton("mill-village", () => leaveBuilding("mill"));
onButton("bakery-shelf", () => openBakery(bakeryRound?.grade));
onButton("bakery-village", () => leaveBuilding("bakery"));
onButton("workshop-shelf", openWorkshop);
onButton("workshop-village", () => leaveBuilding("workshop"));
onButton("village-world", () => openWorld("village"));
onButton("eat", munch);
onButton("sfx", () => toggleSound("effects"));
onButton("bgm", () => toggleSound("music"));
showSoundSettings();

drawTitleArt($("title-art"), drawLeo());
openTitle();
/** Pause or resume free play. Pausing stops the game clock, so nothing in
 *  the room moves or counts, and covers the board with a Resume button,
 *  focused so Space or Enter resumes. */
function setPaused(on: boolean) {
  if (on === paused) return;
  if (on && (scene !== "room" || isCalm() || route.kind !== "free" || state.over)) return;
  paused = on;
  if (on) clock.stop();
  else clock.start(onFrame);
  $("paused").hidden = !on;
  $("pause").setAttribute("aria-pressed", String(on));
  if (on) $("resume").focus();
}

onButton("pause", () => setPaused(!paused));
onButton("resume", () => setPaused(false));

clock.start(onFrame);

function onFrame(now: number) {
  world3d.frame(now);
  arcade.frame(now);
  if (scene !== "room") return;
  dispatch({ type: "tick" });
  if (!isCalm()) showTime();
}
