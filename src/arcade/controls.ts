// Keys held down, and fingers or a mouse on a game's picture. Touch and
// mouse events, not pointer events, which iOS 12 doesn't have.

export interface Keys {
  held(code: string): boolean;
  /** Let go of everything. */
  release(): void;
}

/** Listen for these keys while `active()` is true. `onPress` hears each one
 *  as it goes down. Space and Enter still press a button that has focus. */
export function bindKeys(codes: readonly string[], active: () => boolean, onPress: (code: string) => void = () => {}): Keys {
  const held = new Set<string>();
  const release = () => held.clear();
  window.addEventListener("keydown", (e) => {
    if (!active() || !codes.includes(e.code) || e.ctrlKey || e.metaKey || e.altKey) return;
    if ((e.code === "Space" || e.code === "Enter") && e.target instanceof HTMLButtonElement) return;
    // The page would scroll.
    e.preventDefault();
    held.add(e.code);
    if (!e.repeat) onPress(e.code);
  });
  window.addEventListener("keyup", (e) => held.delete(e.code));
  window.addEventListener("blur", release);
  return { held: (code) => held.has(code), release };
}

/** A place on the picture, in the game's own measure. */
export interface Point {
  readonly x: number;
  readonly y: number;
}

/** Which finger, or the mouse. */
export type Finger = number | "mouse";

export interface FingerActions {
  down(finger: Finger, at: Point): void;
  /** The mouse also moves with no button down; then `down` wasn't called. */
  move(finger: Finger, at: Point): void;
  up(finger: Finger): void;
}

/** Follow every finger on a picture that is `width` game units wide. */
export function bindFingers(canvas: HTMLCanvasElement, width: number, { down, move, up }: FingerActions): void {
  const place = (e: { clientX: number; clientY: number }): Point => {
    const box = canvas.getBoundingClientRect();
    const scale = width / box.width;
    return { x: (e.clientX - box.left) * scale, y: (e.clientY - box.top) * scale };
  };
  const each = (action: (finger: Finger, at: Point) => void) => (e: TouchEvent) => {
    // So the page doesn't scroll, and no mouse events follow.
    e.preventDefault();
    for (const t of Array.from(e.changedTouches)) action(t.identifier, place(t));
  };
  canvas.addEventListener("touchstart", each(down), { passive: false });
  canvas.addEventListener("touchmove", each(move), { passive: false });
  canvas.addEventListener("touchend", each(up));
  canvas.addEventListener("touchcancel", each(up));

  canvas.addEventListener("mousedown", (e) => {
    if (e.button !== 0) return;
    down("mouse", place(e));
    // A drag goes on past the edge of the picture.
    const drag = (e: MouseEvent) => e.target !== canvas && move("mouse", place(e));
    window.addEventListener("mousemove", drag);
    window.addEventListener(
      "mouseup",
      () => {
        window.removeEventListener("mousemove", drag);
        up("mouse");
      },
      { once: true },
    );
  });
  canvas.addEventListener("mousemove", (e) => move("mouse", place(e)));
}
