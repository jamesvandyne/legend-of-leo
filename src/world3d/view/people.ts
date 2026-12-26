// The people of the 3D world: grown-ups who look at Leo, wave, and say
// something when he comes near.

import { BoxGeometry, CylinderGeometry, Group, LatheGeometry, SphereGeometry, TorusGeometry, Vector2, Vector3 } from "three";
import { stacked } from "../../text";
import type { Person, PersonLook, Place } from "../rules";
import { inTalkReach } from "../rules/talk";
import { turnTo } from "../rules/walk";
import { bakeJoints } from "./bake";
import { fitTogether, placeBubbles } from "./bubbles";
import { material, part } from "./make";
import type { Frame } from "./types";

/** How near Leo is when someone looks at him. */
const LOOK_REACH = 5;
const WAVE_SECONDS = 1.6;
const LINE_SECONDS = 4;

interface Body {
  readonly root: Group;
  /** Everything above the hips. */
  readonly trunk: Group;
  readonly arms: readonly Group[];
  readonly elbows: readonly Group[];
  readonly head: Group;
}

export interface PeopleView {
  readonly group: Group;
  animate(frame: Frame): void;
  /** Take their speech bubbles off the page, when Leo leaves. */
  hush(): void;
}

/** The people of a place, with their speech bubbles in `stage`, the box
 *  around the canvas. */
export function drawPeople(place: Place, height: Frame["height"], stage: HTMLElement): PeopleView {
  const group = new Group();
  const people = place.people.map((person, i) => {
    const body = drawPerson(person.look);
    body.root.position.set(person.x, height(person.x, person.z), person.z);
    body.root.rotation.y = person.face;
    group.add(body.root);
    const bubble = document.createElement("div");
    bubble.className = "bubble3d";
    bubble.hidden = true;
    stage.append(bubble);
    return { person, body, bubble, line: -1, near: false, waving: 0, talking: 0, sip: 3 + i * 1.7, look: 0, x: 0, y: 0 };
  });
  const above = new Vector3();
  return {
    group,
    animate({ state, seconds, time, calm, height, camera }) {
      for (const p of people) {
        const { person, body, bubble } = p;
        const { leo } = state;
        const away = Math.hypot(leo.x - person.x, leo.z - person.z);
        const near = inTalkReach(leo, person);
        p.talking += seconds;
        p.waving -= seconds;
        if (near && (!p.near || p.talking > LINE_SECONDS)) {
          if (!p.near) p.waving = WAVE_SECONDS;
          p.talking = 0;
          p.line = (p.line + 1) % person.lines.length;
          bubble.innerHTML = `<b>${stacked(person.name)}</b>${stacked(person.lines[p.line])}`;
        }
        p.near = near;
        pose(person, body, p.waving > 0, sipping(p, seconds), calm ? 0 : time);

        const wanted = away < LOOK_REACH ? Math.max(-1, Math.min(1, turnTo(person.face, Math.atan2(leo.x - person.x, leo.z - person.z)))) : 0;
        p.look += (wanted - p.look) * Math.min(1, seconds * 4);
        body.head.rotation.y = p.look;
        // Someone sitting can't turn round, so they lean round a little.
        if (person.look.sitting) body.trunk.rotation.y = p.look * 0.4;

        bubble.hidden = !near;
        if (!near) continue;
        above.set(person.x, height(person.x, person.z) + (person.look.sitting ? 1.6 : 1.95), person.z).project(camera);
        p.x = ((above.x + 1) / 2) * stage.clientWidth;
        p.y = ((1 - above.y) / 2) * stage.clientHeight;
      }
      const talking = people.filter((p) => p.near);
      if (!talking.length) return;
      const box = ({ x, y, bubble }: { x: number; y: number; bubble: HTMLElement }) => ({ x, y, width: bubble.offsetWidth, height: bubble.offsetHeight });
      // On a narrow screen they take turns, a line each.
      const shown = fitTogether(talking.map(box), stage.clientWidth) ? talking : [talking[talking[0].line % talking.length]];
      const spots = placeBubbles(shown.map(box), stage.clientWidth);
      for (const p of talking) {
        const spot = spots[shown.indexOf(p)];
        // Still there when hidden, so it can be measured.
        p.bubble.style.visibility = spot ? "" : "hidden";
        if (spot) p.bubble.style.transform = `translate(${spot.x}px,${spot.y}px) translate(-50%,-100%)`;
      }
    },
    hush() {
      for (const p of people) {
        p.bubble.hidden = true;
        p.near = false;
      }
    },
  };
}

/** How far through a sip of coffee someone is, from 0 to 1 and back. */
function sipping(p: { person: Person; sip: number }, seconds: number): number {
  if (!p.person.look.mug) return 0;
  p.sip -= seconds;
  if (p.sip < -1.6) p.sip = 7;
  return p.sip < 0 ? Math.sin((-p.sip / 1.6) * Math.PI) : 0;
}

function pose({ look }: Person, { arms, elbows, head }: Body, waving: boolean, sip: number, time: number) {
  arms[0].rotation.set(waving ? -2.7 : look.sitting ? -0.55 : -0.05, 0, waving ? -(0.25 + Math.sin(time * 12) * 0.3) : -0.08);
  elbows[0].rotation.x = waving ? -0.5 : look.sitting ? -1.05 : -0.15;
  if (!look.mug) return;
  arms[1].rotation.x = -0.55 - sip * 0.55;
  elbows[1].rotation.x = -1.05 - sip * 1.1;
  head.rotation.x = -sip * 0.12;
}

function drawPerson(look: PersonLook): Body {
  const skin = material(look.skin, { roughness: 0.55 });
  const hair = material(look.hair, { roughness: 0.7 });
  const top = material(look.top, { roughness: 0.9 });
  const sleeves = look.cardigan ? material(look.cardigan, { roughness: 0.95 }) : top;
  const trousers = material(look.trousers, { roughness: 0.85 });
  const shoes = material(look.shoes ?? "#2a2422", { roughness: 0.5 });
  const white = material("#fbfbf7", { roughness: 0.3 });
  const eyes = material(look.eyes ?? "#3b2414", { roughness: 0.2 });
  const lips = material(look.lips ?? "#c46a6a", { roughness: 0.5 });

  const root = new Group();
  const hips = look.sitting ? 0.5 : 0.86;
  for (const side of [-1, 1]) {
    const hip = new Group();
    hip.position.set(side * 0.085, hips, 0);
    root.add(hip);
    part(hip, new CylinderGeometry(0.075, 0.062, 0.42, 12), trousers, 0, -0.21, 0);
    const knee = new Group();
    knee.position.y = -0.42;
    hip.add(knee);
    part(knee, new SphereGeometry(0.062, 10, 8), trousers, 0, 0, 0);
    part(knee, new CylinderGeometry(0.058, 0.045, 0.38, 12), trousers, 0, -0.19, 0);
    part(knee, new BoxGeometry(0.095, 0.065, 0.24), shoes, 0, -0.42, 0.05);
    part(knee, new SphereGeometry(0.048, 10, 8), shoes, 0, -0.415, 0.15).scale.set(1, 0.7, 1);
    if (look.sitting) {
      hip.rotation.x = -1.5;
      knee.rotation.x = 1.5;
    }
  }

  const body = new Group();
  body.position.y = hips;
  root.add(body);
  part(body, new SphereGeometry(0.16, 16, 12), trousers, 0, 0.02, 0).scale.set(1, 0.65, 0.72);
  const outline = [
    [0.001, 0],
    [0.14, 0],
    [0.13, 0.1],
    [0.135, 0.22],
    [0.16, 0.36],
    [0.175, 0.45],
    [0.15, 0.52],
    [0.06, 0.56],
    [0.001, 0.56],
  ];
  const lathe = (wider: number) => outline.map(([r, y]) => new Vector2(r * wider, y));
  part(body, new LatheGeometry(lathe(1), 20), top, 0, 0.04, 0).scale.z = 0.68;
  if (look.cardigan) part(body, new LatheGeometry(lathe(1.05), 20, Math.PI * 0.18, Math.PI * 1.64), sleeves, 0, 0.04, 0).scale.z = 0.72;
  part(body, new CylinderGeometry(0.045, 0.05, 0.1, 12), skin, 0, 0.62, 0);
  if (look.collar) {
    const collar = material(look.collar, { roughness: 0.8 });
    const band = part(body, new TorusGeometry(0.06, 0.018, 6, 14), collar, 0, 0.58, 0);
    band.rotation.x = Math.PI / 2;
    band.scale.y = 0.8;
    for (const side of [-1, 1]) part(body, new BoxGeometry(0.06, 0.012, 0.07), collar, side * 0.04, 0.585, 0.05).rotation.set(0.5, 0, -side * 0.5);
  }
  if (look.apron) part(body, new BoxGeometry(0.3, 0.5, 0.01), material(look.apron, { roughness: 0.9 }), 0, 0.12, 0.13);

  const arms: Group[] = [];
  const elbows: Group[] = [];
  for (const side of [-1, 1]) {
    const shoulder = new Group();
    shoulder.position.set(side * 0.195, 0.53, 0);
    shoulder.rotation.set(look.sitting ? -0.55 : -0.05, 0, side * 0.08);
    body.add(shoulder);
    part(shoulder, new SphereGeometry(0.064, 12, 10), sleeves, 0, 0, 0);
    part(shoulder, new CylinderGeometry(0.05, 0.043, 0.28, 12), sleeves, 0, -0.14, 0);
    const elbow = new Group();
    elbow.position.y = -0.28;
    elbow.rotation.x = look.sitting ? -1.05 : -0.15;
    shoulder.add(elbow);
    part(elbow, new SphereGeometry(0.044, 10, 8), sleeves, 0, 0, 0);
    part(elbow, new CylinderGeometry(0.042, 0.034, 0.24, 12), sleeves, 0, -0.12, 0);
    part(elbow, new SphereGeometry(0.04, 12, 10), skin, 0, -0.28, 0).scale.set(0.75, 1.15, 0.5);
    if (look.mug && side === 1) {
      part(elbow, new CylinderGeometry(0.045, 0.038, 0.09, 14), white, 0, -0.32, 0.05).rotation.x = 1.5;
      part(elbow, new TorusGeometry(0.026, 0.008, 6, 14), white, 0.05, -0.32, 0.05);
    }
    arms.push(shoulder);
    elbows.push(elbow);
  }

  const head = new Group();
  head.position.y = 0.76;
  body.add(head);
  part(head, new SphereGeometry(0.112, 28, 24), skin, 0, -0.01, 0).scale.set(0.88, 1.13, 0.98);
  part(head, new SphereGeometry(0.05, 16, 12), skin, 0, -0.088, 0.04).scale.set(1.05, 0.7, 0.85);
  for (const side of [-1, 1]) {
    part(head, new SphereGeometry(0.024, 10, 8), skin, side * 0.1, -0.005, -0.005).scale.set(0.5, 1.2, 0.8);
    part(head, new SphereGeometry(0.017, 12, 10), white, side * 0.037, 0.012, 0.088).scale.set(1.2, 0.85, 0.6);
    part(head, new SphereGeometry(0.0105, 10, 8), eyes, side * 0.037, 0.012, 0.097);
    part(head, new BoxGeometry(0.038, 0.008, 0.012), hair, side * 0.04, 0.042, 0.095).rotation.z = -side * 0.12;
  }
  part(head, new SphereGeometry(0.016, 10, 8), skin, 0, -0.018, 0.107).scale.set(0.9, 1.5, 1);
  part(head, new SphereGeometry(0.02, 10, 6), lips, 0, -0.06, 0.103).scale.set(1.3, 0.32, 0.45);

  if (look.cheeks) {
    const pink = material(look.cheeks, { transparent: true, opacity: 0.45 });
    for (const side of [-1, 1]) part(head, new SphereGeometry(0.018, 8, 6), pink, side * 0.06, -0.025, 0.08).scale.set(1, 0.6, 0.4);
  }

  const cap = part(head, new SphereGeometry(0.122, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.52), hair, 0, 0.012, -0.008);
  cap.scale.set(0.95, 1.08, 1.05);
  cap.rotation.x = -0.25;
  if (look.longHair) {
    part(head, new SphereGeometry(0.13, 18, 14), hair, 0, -0.12, -0.06).scale.set(1, 1.9, 0.6);
    const fringe = part(head, new SphereGeometry(0.09, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), hair, 0, 0.068, 0.05);
    fringe.scale.set(1.12, 0.42, 0.78);
    fringe.rotation.x = 0.95;
    for (const side of [-1, 1]) part(head, new SphereGeometry(0.04, 12, 10), hair, side * 0.1, -0.1, 0.02).scale.set(0.7, 3, 0.9);
  } else {
    part(head, new SphereGeometry(0.119, 20, 14, Math.PI * 0.92, Math.PI * 1.16, 0, Math.PI * 0.68), hair, 0, 0, -0.005).scale.set(0.95, 1.05, 1.02);
  }
  if (look.beard) {
    part(head, new SphereGeometry(0.089, 18, 14, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), hair, 0, -0.05, 0.022).scale.set(1, 0.95, 1.02);
    part(head, new BoxGeometry(0.06, 0.014, 0.02), hair, 0, -0.045, 0.1);
  }
  if (look.glasses) {
    const frames = material("#2a2a2a", { metalness: 0.5, roughness: 0.3 });
    for (const side of [-1, 1]) part(head, new TorusGeometry(0.024, 0.004, 6, 16), frames, side * 0.038, 0.012, 0.106);
    part(head, new BoxGeometry(0.03, 0.004, 0.004), frames, 0, 0.016, 0.108);
  }
  if (look.hat) {
    const felt = material(look.hat, { roughness: 0.85 });
    part(head, new CylinderGeometry(0.118, 0.126, 0.09, 20), felt, 0, 0.11, -0.01);
    part(head, new CylinderGeometry(0.15, 0.15, 0.012, 20), felt, 0, 0.07, 0.02);
  }
  // Shadows from their own hair would hide their faces.
  head.traverse((o) => {
    o.receiveShadow = false;
  });
  // A person is about fifty shapes, which is a lot to draw one by one.
  bakeJoints(root, material("#ffffff", { vertexColors: true, roughness: 0.75 }));
  return { root, trunk: body, arms, elbows, head };
}
