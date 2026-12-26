// Turns keys and touches into what Leo is asked to do. Unlike a room's
// keys, these are held down.

import type { Input } from "./rules";

type Press = "jump" | "swing" | "grab";

const WALK_KEYS: Record<string, { x: number; z: number }> = {
  ArrowUp: { x: 0, z: -1 },
  ArrowDown: { x: 0, z: 1 },
  ArrowLeft: { x: -1, z: 0 },
  ArrowRight: { x: 1, z: 0 },
  KeyW: { x: 0, z: -1 },
  KeyS: { x: 0, z: 1 },
  KeyA: { x: -1, z: 0 },
  KeyD: { x: 1, z: 0 },
};
/** Keys that do something once each time they are pressed. */
const PRESS_KEYS: Record<string, Press> = {
  KeyK: "jump",
  KeyX: "jump",
  ShiftLeft: "jump",
  ShiftRight: "jump",
  Space: "swing",
  KeyJ: "swing",
  KeyZ: "swing",
  KeyE: "grab",
  KeyL: "grab",
  KeyC: "grab",
};
const SHIELD_KEYS = ["KeyF", "KeyQ"];
/** How far a finger moves from where it went down to walk at full speed. */
const STICK_REACH = 40;

/** Which way a stick is pushed when a finger has moved this far, from -1 to
 *  1 each way and never more than 1 in all. */
export function stickPush(dx: number, dy: number): { x: number; z: number } {
  const reach = Math.max(STICK_REACH, Math.hypot(dx, dy));
  return { x: dx / reach, z: dy / reach };
}

/** Which way the held keys point, from -1 to 1 each way. */
export function keysPush(held: Iterable<string>): { x: number; z: number } {
  let x = 0;
  let z = 0;
  for (const code of Array.from(held)) {
    x += WALK_KEYS[code]?.x ?? 0;
    z += WALK_KEYS[code]?.z ?? 0;
  }
  return { x: Math.sign(x), z: Math.sign(z) };
}

export interface Controls {
  /** What is asked for now. A press is handed over once. */
  read(): Input;
  /** Let go of everything. */
  release(): void;
}

export interface TouchParts {
  /** Where a finger can push the stick, and the knob it moves. */
  stick: HTMLElement;
  knob: HTMLElement;
  jump: HTMLElement;
  swing: HTMLElement;
  grab: HTMLElement;
  /** Held down. */
  shield: HTMLElement;
}

/** Listen for keys and touches, taking notice only while `active()`. */
export function bindControls(target: Window, { stick, knob, ...buttons }: TouchParts, active: () => boolean): Controls {
  const held = new Set<string>();
  const pressed = new Set<Press>();
  let shieldTouched = false;
  let finger: { id: number; x: number; y: number } | null = null;
  let push = { x: 0, z: 0 };

  const dropStick = () => {
    finger = null;
    push = { x: 0, z: 0 };
    knob.style.transform = "";
  };
  const release = () => {
    held.clear();
    pressed.clear();
    shieldTouched = false;
    dropStick();
  };

  target.addEventListener("keydown", (e) => {
    if (!active() || e.ctrlKey || e.metaKey || e.altKey) return;
    if (WALK_KEYS[e.code]) {
      e.preventDefault();
      held.add(e.code);
    } else if (PRESS_KEYS[e.code]) {
      // Space would scroll the page.
      e.preventDefault();
      if (!e.repeat) pressed.add(PRESS_KEYS[e.code]);
    } else if (SHIELD_KEYS.includes(e.code)) held.add(e.code);
  });
  target.addEventListener("keyup", (e) => held.delete(e.code));
  target.addEventListener("blur", release);

  // Touch events, not pointer events, which iOS 12 doesn't have. Each finger
  // is followed by its number, so he can walk and jump at once.
  const HOLD = { passive: false } as const; // so the page doesn't scroll
  stick.addEventListener(
    "touchstart",
    (e) => {
      e.preventDefault();
      if (finger) return;
      const t = e.changedTouches[0];
      finger = { id: t.identifier, x: t.clientX, y: t.clientY };
    },
    HOLD,
  );
  stick.addEventListener(
    "touchmove",
    (e) => {
      e.preventDefault();
      for (const t of Array.from(e.changedTouches)) {
        if (!finger || t.identifier !== finger.id) continue;
        push = stickPush(t.clientX - finger.x, t.clientY - finger.y);
        knob.style.transform = `translate(${push.x * STICK_REACH}px,${push.z * STICK_REACH}px)`;
      }
    },
    HOLD,
  );
  const lift = (e: TouchEvent) => {
    if (Array.from(e.changedTouches).some((t) => t.identifier === finger?.id)) dropStick();
  };
  stick.addEventListener("touchend", lift);
  stick.addEventListener("touchcancel", lift);
  for (const press of ["jump", "swing", "grab"] as const)
    buttons[press].addEventListener(
      "touchstart",
      (e) => {
        e.preventDefault();
        pressed.add(press);
      },
      HOLD,
    );
  buttons.shield.addEventListener(
    "touchstart",
    (e) => {
      e.preventDefault();
      shieldTouched = true;
    },
    HOLD,
  );
  for (const end of ["touchend", "touchcancel"] as const) buttons.shield.addEventListener(end, () => (shieldTouched = false));

  return {
    read() {
      const keys = keysPush(held);
      const input: Input = {
        ...(keys.x || keys.z ? keys : push),
        jump: pressed.has("jump"),
        swing: pressed.has("swing"),
        grab: pressed.has("grab"),
        shield: shieldTouched || SHIELD_KEYS.some((k) => held.has(k)),
      };
      pressed.clear();
      return input;
    },
    release,
  };
}
