// The game's only clock. It counts game time in ms and calls onTick once
// per animation frame. Game time stops while the tab is hidden (browsers
// pause animation frames then), and a long gap between frames counts as
// one short frame, so the game never jumps ahead after a pause.

const MAX_FRAME_MS = 100;

export interface Clock {
  /** Game time in ms since the clock was created. */
  now(): number;
  start(onTick: (now: number) => void): void;
  stop(): void;
}

export function createClock(): Clock {
  let gameTime = 0;
  let lastFrame: number | null = null;
  let frame = 0;

  return {
    now: () => gameTime,
    start(onTick) {
      const loop = (t: number) => {
        if (lastFrame !== null) gameTime += Math.min(t - lastFrame, MAX_FRAME_MS);
        lastFrame = t;
        onTick(gameTime);
        frame = requestAnimationFrame(loop);
      };
      frame = requestAnimationFrame(loop);
    },
    stop() {
      cancelAnimationFrame(frame);
      lastFrame = null;
    },
  };
}
