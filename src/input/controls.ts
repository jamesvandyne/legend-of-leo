import type { Action } from "../game";

const KEYS: Record<string, Action> = {
  ArrowUp: { type: "move", dir: "up" },
  ArrowDown: { type: "move", dir: "down" },
  ArrowLeft: { type: "move", dir: "left" },
  ArrowRight: { type: "move", dir: "right" },
  " ": { type: "munch" },
};

/** The game action for a key, or null if the key does nothing. */
export function actionForKey(key: string): Action | null {
  return KEYS[key] ?? null;
}

/** Send game actions for key presses while `active()` is true. Other times the
 *  keys keep their usual job, so Space can press a focused button.
 *  Returns a function that stops listening. */
export function bindKeyboard(
  target: Window,
  onAction: (action: Action) => void,
  active: () => boolean,
): () => void {
  const listener = (e: KeyboardEvent) => {
    const action = actionForKey(e.key);
    if (!action || !active()) return;
    e.preventDefault();
    onAction(action);
  };
  target.addEventListener("keydown", listener);
  return () => target.removeEventListener("keydown", listener);
}
