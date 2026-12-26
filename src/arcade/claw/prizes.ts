// The claw machine's prizes, drawn on a canvas.

import type { PrizeKind } from "./rules";

export interface PrizeShape {
  readonly kind: PrizeKind;
  readonly x: number;
  readonly y: number;
  readonly radius: number;
  readonly tilt: number;
}

const TURN = Math.PI * 2;

/** What a prize is drawn with, all in parts of its size: 1 is its edge. */
interface Pen {
  readonly g: CanvasRenderingContext2D;
  dot(x: number, y: number, radius: number, css: string): void;
  oval(x: number, y: number, across: number, down: number, css: string, turn?: number): void;
  shape(css: string, points: readonly (readonly [number, number])[]): void;
  eyes(y: number, size?: number, apart?: number): void;
  smile(y: number, radius: number, css: string, from: number): void;
}

export function drawPrize(g: CanvasRenderingContext2D, { kind, x, y, radius, tilt }: PrizeShape): void {
  g.save();
  g.translate(x, y);
  g.rotate(tilt);
  g.scale(radius, radius);
  const oval: Pen["oval"] = (x, y, across, down, css, turn = 0) => {
    g.fillStyle = css;
    g.beginPath();
    g.ellipse(x, y, across, down, turn, 0, TURN);
    g.fill();
  };
  const dot: Pen["dot"] = (x, y, size, css) => oval(x, y, size, size, css);
  DRAW[kind]({
    g,
    dot,
    oval,
    shape(css, points) {
      g.fillStyle = css;
      g.beginPath();
      for (const [x, y] of points) g.lineTo(x, y);
      g.closePath();
      g.fill();
    },
    eyes(y, size = 0.11, apart = 0.3) {
      for (const side of [-1, 1]) {
        dot(side * apart, y, size, "#1a1a1a");
        dot(side * apart + size * 0.3, y - size * 0.3, size * 0.35, "#fff");
      }
    },
    smile(y, size, css, from) {
      g.strokeStyle = css;
      g.lineWidth = 0.07;
      g.beginPath();
      g.arc(0, y, size, from, Math.PI - from);
      g.stroke();
    },
  });
  g.restore();
}

const DRAW: Record<PrizeKind, (pen: Pen) => void> = {
  sophie({ g, dot, oval, eyes }) {
    for (const side of [-1, 1]) dot(side * 0.72, -0.5, 0.4, "#7d8288");
    dot(0, 0, 1, "#a9aeb4");
    oval(0, 0.45, 0.62, 0.48, "#eef0f2");
    // Her bushy eyebrows.
    g.fillRect(-0.55, -0.42, 0.4, 0.12);
    g.fillRect(0.15, -0.42, 0.4, 0.12);
    eyes(-0.15);
    dot(0, 0.12, 0.14, "#222");
  },
  dokka({ g, shape, eyes, smile }) {
    g.fillStyle = "#2f6fd8";
    g.fillRect(-0.85, -0.75, 1.7, 1.5);
    g.fillStyle = "#b8262a";
    g.fillRect(-0.85, -0.75, 1.7, 0.25);
    g.fillRect(-0.85, 0.5, 1.7, 0.25);
    for (const side of [-1, 1])
      shape("#f4f1e6", [
        [side * 0.5, -0.75],
        [side * 0.85, -1.25],
        [side * 0.25, -0.75],
      ]);
    eyes(-0.05);
    smile(0.2, 0.25, "#1a1a1a", 0.2);
  },
  slimeKing({ dot, oval, shape, eyes }) {
    dot(0, 0.1, 1, "#55c25a");
    oval(-0.35, -0.25, 0.25, 0.15, "#8ee07a", -0.5);
    shape("#f2c63a", [
      [-0.5, -0.6],
      [-0.5, -1.05],
      [-0.25, -0.8],
      [0, -1.15],
      [0.25, -0.8],
      [0.5, -1.05],
      [0.5, -0.6],
    ]);
    eyes(0);
    dot(0, 0.45, 0.18, "#1f6b2a");
  },
  leo({ g, dot, shape, eyes, smile }) {
    dot(0, 0, 1, "#f1c9a5");
    g.fillStyle = "#6b3e2a";
    g.beginPath();
    g.arc(0, -0.1, 1.02, Math.PI * 1.05, Math.PI * 1.95);
    g.fill();
    for (let i = -2; i <= 2; i++)
      shape("#6b3e2a", [
        [i * 0.3 - 0.15, -0.55],
        [i * 0.3, -0.2],
        [i * 0.3 + 0.15, -0.55],
      ]);
    eyes(0.05);
    for (const side of [-1, 1]) dot(side * 0.5, 0.35, 0.12, "#f3a3a3");
    smile(0.3, 0.2, "#7a3b1c", 0.3);
  },
  bear({ dot, eyes }) {
    for (const side of [-1, 1]) dot(side * 0.7, -0.7, 0.35, "#a0703a");
    dot(0, 0, 1, "#b98245");
    dot(0, 0.35, 0.38, "#e8c890");
    eyes(-0.15);
    dot(0, 0.22, 0.12, "#3a2210");
  },
  duck({ dot, oval }) {
    dot(0, 0, 1, "#f6d23a");
    oval(0.55, 0.15, 0.45, 0.2, "#f08a24");
    dot(0.15, -0.3, 0.13, "#1a1a1a");
  },
  slime({ g, eyes }) {
    g.fillStyle = "#7fd8ff";
    g.beginPath();
    g.moveTo(-1, 0.7);
    g.quadraticCurveTo(-1, -1, 0, -1);
    g.quadraticCurveTo(1, -1, 1, 0.7);
    g.closePath();
    g.fill();
    eyes(0);
  },
  star({ shape, eyes }) {
    const point = (i: number): [number, number] => {
      const turn = -Math.PI / 2 + (i * Math.PI) / 5;
      const out = i % 2 ? 0.5 : 1.05;
      return [Math.cos(turn) * out, Math.sin(turn) * out];
    };
    shape(
      "#ffd34d",
      Array.from({ length: 10 }, (_, i) => point(i)),
    );
    eyes(0.05, 0.09, 0.2);
  },
};
