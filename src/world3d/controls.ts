// Turns keys and touches into what Leo is asked to do. Unlike a room's
// keys, these are held down.

import type { Input } from "./rules";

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
const JUMP_KEYS = ["KeyK", "KeyX", "ShiftLeft", "ShiftRight"];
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
  /** What is asked for now. A jump is handed over once. */
  read(): Input;
  /** Let go of everything. */
  release(): void;
}

export interface TouchParts {
  /** Where a finger can push the stick, and the knob it moves. */
  stick: HTMLElement;
  knob: HTMLElement;
  jump: HTMLElement;
}

/** Listen for keys and touches, taking notice only while `active()`. */
export function bindControls(target: Window, { stick, knob, jump }: TouchParts, active: () => boolean): Controls {
  const held = new Set<string>();
  let jumped = false;
  let finger: { id: number; x: number; y: number } | null = null;
  let push = { x: 0, z: 0 };

  const dropStick = () => {
    finger = null;
    push = { x: 0, z: 0 };
    knob.style.transform = "";
  };
  const release = () => {
    held.clear();
    jumped = false;
    dropStick();
  };

  target.addEventListener("keydown", (e) => {
    if (!active() || e.ctrlKey || e.metaKey || e.altKey) return;
    if (WALK_KEYS[e.code]) {
      e.preventDefault();
      held.add(e.code);
    } else if (JUMP_KEYS.includes(e.code) && !e.repeat) jumped = true;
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
  jump.addEventListener(
    "touchstart",
    (e) => {
      e.preventDefault();
      jumped = true;
    },
    HOLD,
  );

  return {
    read() {
      const keys = keysPush(held);
      const input = { ...(keys.x || keys.z ? keys : push), jump: jumped };
      jumped = false;
      return input;
    },
    release,
  };
}
