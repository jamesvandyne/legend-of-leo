// The Number Mill: a page of wheels to pick from, and one wheel to turn, with
// its question, four sacks of grain and a picture for counting it out.

import { fact, KIND_TEXT, paddleNumbers, WHEEL_KINDS, type Grain, type Wheel, type WheelKind } from "../content/mill";
import { inline, stacked, type Bilingual } from "../text";
import { strings } from "../text/strings";
import type { WheelResult, WheelResults } from "../world/progress";
import { plain } from "./marks";

/** How long a finished wheel is given to spin round: a moment longer than the
 *  1.3s it takes in styles.css. */
export const SPIN_MS = 1400;

/** A wheel being turned, and the question it is at. */
export interface WheelShown {
  wheel: Wheel;
  /** The paddle being asked, from 1. */
  paddle: number;
  /** The paddles lit so far. */
  lit: readonly number[];
  /** The numbers on the sacks. */
  sacks: readonly number[];
  /** Whether the right sack has been found. */
  solved: boolean;
}

export interface MillActions {
  turn(wheel: Wheel): void;
  pick(sack: number): void;
}

export interface MillView {
  /** Show the page of wheels, with a seal for each kind in `sealed` and keyboard focus on the wheel with this id,
   *  or on the first. */
  showWheels(shown: readonly Wheel[], results: WheelResults, sealed: readonly WheelKind[], focus?: string): void;
  /** Put a wheel up, and ask its question. */
  openWheel(next: WheelShown): void;
  /** Turn the wheel to its next question and bring out its sacks, with
   *  keyboard focus on the first. */
  ask(next: WheelShown): void;
  /** Show what picking a sack did, and say `message` about it. */
  picked(now: WheelShown, sack: number, message: Bilingual): void;
  /** Spin the finished wheel round once. */
  spin(): void;
}

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

// --- The page of wheels ---

const RESULT_TEXT: Record<WheelResult | "new", Bilingual> = {
  new: strings.wheelNew,
  finished: strings.wheelFinished,
  golden: strings.wheelGolden,
};

/** A little wheel: plain at first, with lit paddles once finished, and gold
 *  with a star on its hub when golden. */
function wheelIcon(result: WheelResult | "new"): string {
  const wood = result === "golden" ? "#c98a12" : "#6b4526";
  const plate = result === "new" ? "#a58a6c" : "#ffd24a";
  const paddles = range(8)
    .map((i) => `<path d="M0 0V-14" transform="rotate(${i * 45})" stroke="${wood}" stroke-width="2"/><rect x="-4" y="-19" width="8" height="6" rx="1" transform="rotate(${i * 45})" fill="${plate}" stroke="${wood}"/>`)
    .join("");
  const star =
    result === "golden"
      ? `<path d="M0 -9L2.6 -3.4L8.6 -2.8L4.2 1.4L5.4 7.4L0 4.4L-5.4 7.4L-4.2 1.4L-8.6 -2.8L-2.6 -3.4Z" fill="#ffe45c" stroke="${wood}"/>`
      : `<circle r="3" fill="${wood}"/>`;
  return `<svg viewBox="-20 -20 40 40" aria-hidden="true"><circle r="11.5" fill="none" stroke="${wood}" stroke-width="2"/>${paddles}${star}</svg>`;
}

const RESULT_CLASS: Record<WheelResult | "new", string> = { new: "", finished: " found", golden: " done" };

// --- One wheel ---

const SACK = `<svg viewBox="0 0 80 88" preserveAspectRatio="none" aria-hidden="true"><path d="M24 20L18 5Q40 11 62 5L56 20Q80 38 74 78Q72 86 62 86H18Q8 86 6 78Q0 38 24 20Z" fill="#eadcb8" stroke="#9a8250" stroke-width="3"/><path d="M23 21Q40 27 57 21" stroke="#b3202c" stroke-width="4" fill="none"/></svg>`;

/** The wheel over the water, centred on 0,0, with paddle 1 at the top. Its
 *  turning parts are turned by `turnTo`. */
function wheelSvg(wheel: Wheel): string {
  const paddles = paddleNumbers(wheel)
    .map(
      (_, i) =>
        `<g class="paddle" transform="rotate(${(i * 360) / wheel.paddles})"><path d="M0 -18V-74" stroke="#7a5230" stroke-width="7"/>` +
        `<rect class="plate" x="-23" y="-105" width="46" height="36" rx="6"/>` +
        `<g transform="translate(0 -87)"><text class="num" dy=".36em"></text></g></g>`,
    )
    .join("");
  return (
    `<svg viewBox="-118 -112 236 226" role="img"><path d="M-118 78Q-100 72 -80 78T-40 78T0 78T40 78T80 78T118 78V114H-118Z" fill="#4f9ec4"/>` +
    `<g class="turn"><circle r="66" fill="none" stroke="#6b4526" stroke-width="8"/>${paddles}</g>` +
    `<circle r="42" fill="#fdf6dc" stroke="#c99a3b" stroke-width="5"/>` +
    `<path d="M-118 94Q-100 88 -80 94T-40 94T0 94T40 94T80 94T118 94V114H-118Z" fill="#6bb8dc" opacity=".85"/></svg>`
  );
}

/** The space a picture of grains is drawn in, at least: a small one isn't
 *  blown up to fill it. */
const GRAIN_BOX = 236;
const grainAt = (x: number, y: number) =>
  `<g transform="translate(${x} ${y})"><ellipse rx="8" ry="10" fill="#d99a2b" stroke="#8a5a10" stroke-width="1.4"/><path d="M0 -6V6" stroke="#8a5a10" stroke-width="1.2"/></g>`;

/** A question in grains. */
function grainSvg(grain: Grain): string {
  const { width, height, body } = drawGrain(grain);
  const w = Math.max(width, GRAIN_BOX);
  const h = Math.max(height, GRAIN_BOX);
  return `<svg viewBox="${(width - w) / 2} ${(height - h) / 2} ${w} ${h}" aria-hidden="true">${body}</svg>`;
}

type Groups = Extract<Grain, { groups: number }>;
type Spaces = Extract<Grain, { kind: "spaces" }>;
type Drawing = { width: number; height: number; body: string };

function drawGrain(grain: Grain): Drawing {
  switch (grain.kind) {
    case "rows":
      return drawRows(grain);
    case "rings":
      return drawRings(grain);
    case "spaces":
      return drawSpaces(grain);
  }
}

function drawRows({ groups, each }: Groups): Drawing {
  const gap = 26;
  const width = each * gap + 8;
  const row = (y: number) =>
    `<rect x="1" y="${y * gap + 1}" width="${width - 2}" height="${gap - 2}" rx="11" fill="#eddcae"/>` +
    range(each).map((x) => grainAt(4 + (x + 0.5) * gap, (y + 0.5) * gap)).join("");
  return { width, height: groups * gap, body: range(groups).map(row).join("") };
}

function drawRings({ groups, each }: Groups): Drawing {
  const gap = 24;
  const across = each <= 4 ? 2 : 3;
  const w = across * gap + 8;
  const h = Math.ceil(each / across) * gap + 8;
  const perRow = groups === 4 ? 2 : Math.min(groups, 3);
  const ring = (i: number) =>
    `<g transform="translate(${(i % perRow) * (w + 8) + 2} ${Math.floor(i / perRow) * (h + 6) + 2})">` +
    `<rect width="${w}" height="${h}" rx="18" fill="#f6ebcb" stroke="#2f7a80" stroke-width="2.5"/>` +
    range(each).map((n) => grainAt(4 + ((n % across) + 0.5) * gap, 4 + (Math.floor(n / across) + 0.5) * gap)).join("") +
    `</g>`;
  return {
    width: perRow * (w + 8) - 4,
    height: Math.ceil(groups / perRow) * (h + 6) - 2,
    body: range(groups).map(ring).join(""),
  };
}

function drawSpaces({ full, empty }: Spaces): Drawing {
  // In rows of five, so a ten is easy to see.
  const gap = 44;
  const at = (i: number) => [((i % 5) + 0.5) * gap, (Math.floor(i / 5) + 0.5) * gap] as const;
  const place = (i: number) => {
    const [x, y] = at(i);
    const ring = `<circle cx="${x}" cy="${y}" r="17" fill="${i < full ? "#eddcae" : "#fff"}" stroke="#8a7a50" stroke-width="2"${i < full ? "" : ' stroke-dasharray="5 4"'}/>`;
    return ring + (i < full ? grainAt(x, y) : "");
  };
  return { width: 5 * gap, height: Math.ceil((full + empty) / 5) * gap, body: range(full + empty).map(place).join("") };
}

export function createMillView(el: HTMLElement, actions: MillActions): MillView {
  /** How far the wheel has turned, in degrees. It only ever grows, so the
   *  wheel always turns the same way. */
  let angle = 0;
  let grainOpen = false;
  let shown: WheelShown;

  const part = (cls: string) => el.querySelector<HTMLElement>(`.${cls}`)!;

  // Holding Enter down mustn't pick a sack of the next question.
  el.addEventListener("keydown", (e) => {
    if (e.repeat && (e.key === "Enter" || e.key === " ")) e.preventDefault();
  });

  function tile(wheel: Wheel, results: WheelResults): HTMLButtonElement {
    const result = results[wheel.id] ?? "new";
    const name = KIND_TEXT[wheel.kind].name(wheel.of);
    const b = document.createElement("button");
    b.className = `tile${RESULT_CLASS[result]}`;
    b.dataset.wheel = wheel.id;
    b.innerHTML = `${wheelIcon(result)}<span class="name">${stacked(name)}</span><span class="tag">${stacked(RESULT_TEXT[result])}</span>`;
    b.setAttribute("aria-label", plain(name, RESULT_TEXT[result]));
    b.onclick = () => actions.turn(wheel);
    return b;
  }

  /** Turn the wheel, its numbers staying upright. */
  function turnTo(next: number) {
    angle = next;
    const step = 360 / shown.wheel.paddles;
    part("turn").style.transform = `rotate(${angle}deg)`;
    el.querySelectorAll<SVGElement>(".num").forEach((num, i) => (num.style.transform = `rotate(${-i * step - angle}deg)`));
  }

  /** Light the paddles found so far: a lit one shows its answer, a dark one
   *  its part of the question. */
  function light() {
    const { wheel, lit, paddle } = shown;
    const paddles = el.querySelectorAll(".paddle");
    for (const n of paddleNumbers(wheel)) {
      const on = lit.includes(n);
      paddles[n - 1].setAttribute("class", `paddle${on ? " lit" : ""}${n === paddle ? " now" : ""}`);
      paddles[n - 1].querySelector(".num")!.textContent = on ? String(fact(wheel, n).answer) : fact(wheel, n).part;
    }
    const svg = part("wheelbox").querySelector("svg")!;
    svg.setAttribute("aria-label", plain(KIND_TEXT[wheel.kind].name(wheel.of), strings.paddlesLit(lit.length, wheel.paddles)));
  }

  /** Cover the wheel with the question in grains, or uncover it. */
  function showGrain(on: boolean) {
    grainOpen = on;
    const { grain, caption } = fact(shown.wheel, shown.paddle);
    const picture = part("grain");
    picture.hidden = !on;
    picture.innerHTML = on ? `<p>${stacked(caption)}</p><div class="grains" role="img" aria-label="${plain(caption)}">${grainSvg(grain)}</div>` : "";
    part("turner").setAttribute("aria-hidden", String(on));
    // The changed label says which it is, so there is no aria-pressed too.
    part("count").innerHTML = stacked(on ? strings.backToWheel : strings.countGrain);
  }

  const say = (message: Bilingual, tone = "") => {
    part("say").className = `say ${tone}`;
    part("say").innerHTML = stacked(message);
  };

  const sackButtons = () => [...part("sacks").children] as HTMLButtonElement[];

  function ask(next: WheelShown) {
    shown = next;
    const step = 360 / next.wheel.paddles;
    const top = -(next.paddle - 1) * step;
    // On to the paddle, or right round if it is at the top already.
    const by = (((top - angle) % 360) + 360) % 360;
    turnTo(angle + (by < 1 ? by + 360 : by));
    light();
    showGrain(false);
    part("question").textContent = fact(next.wheel, next.paddle).question;
    say(strings.pickSack);
    part("sacks").replaceChildren(
      ...next.sacks.map((sack) => {
        const b = document.createElement("button");
        b.className = "sack";
        b.innerHTML = `${SACK}<span>${sack}</span>`;
        b.onclick = () => actions.pick(sack);
        return b;
      }),
    );
    sackButtons()[0].focus();
  }

  return {
    showWheels(wheels, results, sealed, focus) {
      const sections = WHEEL_KINDS.filter((kind) => wheels.some((w) => w.kind === kind)).map((kind) => {
        const section = document.createElement("div");
        section.innerHTML =
          `<h3>${inline(KIND_TEXT[kind].heading)}</h3>` +
          (sealed.includes(kind) ? `<p class="seal">🏅 ${inline(KIND_TEXT[kind].seal)}</p>` : "") +
          `<div class="tiles"></div>`;
        section.querySelector(".tiles")!.append(...wheels.filter((w) => w.kind === kind).map((w) => tile(w, results)));
        return section;
      });
      const intro = document.createElement("p");
      intro.innerHTML = inline(strings.pickWheel);
      el.replaceChildren(intro, ...sections);
      const tiles = [...el.querySelectorAll<HTMLButtonElement>(".tile")];
      (tiles.find((t) => t.dataset.wheel === focus) ?? tiles[0]).focus();
    },
    openWheel(next) {
      angle = 0;
      shown = next;
      el.innerHTML =
        `<div class="wheelbox"><div class="turner">${wheelSvg(next.wheel)}<div class="hub" aria-hidden="true">${stacked(KIND_TEXT[next.wheel.kind].name(next.wheel.of))}</div></div><div class="grain" hidden></div></div>` +
        `<div class="ask"><b class="question" id="mill-question" aria-live="polite"></b><button class="b count"></button></div>` +
        `<p class="say" aria-live="polite"></p><div class="sacks" role="group" aria-labelledby="mill-question"></div>`;
      part("count").onclick = () => showGrain(!grainOpen);
      turnTo(0);
      void part("wheelbox").offsetWidth; // so the wheel turns from here
      ask(next);
    },
    ask,
    picked(now, sack, message) {
      shown = now;
      const b = sackButtons()[now.sacks.indexOf(sack)];
      b.classList.remove("no");
      void b.offsetWidth; // restart the shake
      b.classList.add(now.solved ? "yes" : "no");
      say(message, now.solved ? "good" : "bad");
      if (!now.solved) return;
      const found = fact(now.wheel, now.paddle);
      part("question").textContent = `${found.ask} ${found.makes}`;
      // Not `disabled`, so keyboard focus stays until the next question.
      for (const s of sackButtons()) s.setAttribute("aria-disabled", "true");
      light();
    },
    spin() {
      showGrain(false);
      part("turner").classList.add("spin");
      void part("turner").offsetWidth;
      turnTo(angle + 360);
      say(strings.wheelDone, "good");
    },
  };
}
