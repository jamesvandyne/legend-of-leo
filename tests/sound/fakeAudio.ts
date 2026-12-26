// A browser's sound, faked: it plays nothing, but remembers what it was
// asked to play and when, and its clock is moved by hand.

/** A sound that was started, with everything that was set on its way out. */
export interface Played {
  readonly kind: string;
  readonly start: number;
  readonly end: number;
  readonly wave?: string;
  readonly freq?: number;
  readonly node: FakeNode;
}

/** A number that changes over time, as [how, value, when, more]. */
type Change = [string, number, number, number?];

export class FakeParam {
  readonly changes: Change[] = [];
  constructor(private now: number) {}
  get value() {
    return this.now;
  }
  set value(v: number) {
    this.now = v;
    this.changes.push(["set", v, -1]);
  }
  setValueAtTime(v: number, at: number) {
    this.now = v;
    this.changes.push(["set", v, at]);
  }
  linearRampToValueAtTime(v: number, at: number) {
    this.now = v;
    this.changes.push(["line", v, at]);
  }
  exponentialRampToValueAtTime(v: number, at: number) {
    this.now = v;
    this.changes.push(["curve", v, at]);
  }
  setTargetAtTime(v: number, at: number, slowness: number) {
    this.now = v;
    this.changes.push(["towards", v, at, slowness]);
  }
}

export class FakeNode {
  readonly to: FakeNode[] = [];
  readonly gain = new FakeParam(1);
  readonly frequency = new FakeParam(440);
  readonly delayTime = new FakeParam(0);
  type = "";
  buffer: unknown = null;
  private startsAt = 0;
  constructor(
    readonly kind: string,
    private readonly played: Played[],
  ) {}
  connect(node: FakeNode) {
    this.to.push(node);
  }
  disconnect() {
    this.to.length = 0;
  }
  start(at: number) {
    this.startsAt = at;
  }
  stop(end: number) {
    const freq = this.frequency.changes[0]?.[1];
    this.played.push({ kind: this.kind, start: this.startsAt, end, wave: this.type, freq, node: this });
  }
  /** Everything this sound goes through, nearest first, each once. */
  path(): FakeNode[] {
    const through: FakeNode[] = [];
    const follow = (node: FakeNode) => {
      for (const n of node.to)
        if (!through.includes(n)) {
          through.push(n);
          follow(n);
        }
    };
    follow(this);
    return through;
  }
}

export class FakeWindow {
  readonly played: Played[] = [];
  time = 0;
  readonly document = { hidden: false, addEventListener: () => {} };
  private readonly heard = new Map<string, () => void>();
  private timers = new Map<number, () => void>();
  private lastTimer = 0;
  /** So `new AudioContext()` in the synth makes one of these. */
  readonly AudioContext: unknown;

  constructor() {
    const { played } = this;
    const clock = () => this.time;
    const node = (kind: string) => () => new FakeNode(kind, played);
    this.AudioContext = class {
      readonly state = "running";
      readonly sampleRate = 8;
      readonly destination = new FakeNode("speakers", played);
      readonly createGain = node("gain");
      readonly createOscillator = node("tone");
      readonly createBufferSource = node("noise");
      readonly createBiquadFilter = node("filter");
      readonly createDelay = node("delay");
      readonly createBuffer = () => ({ getChannelData: () => new Float32Array(8) });
      get currentTime() {
        return clock();
      }
    };
  }
  addEventListener(name: string, listener: () => void) {
    this.heard.set(name, listener);
  }
  setInterval(tick: () => void) {
    this.timers.set(++this.lastTimer, tick);
    return this.lastTimer;
  }
  clearInterval(id: number) {
    this.timers.delete(id);
  }
  setTimeout() {}
  /** Press a key, which is what lets a browser start its sound. */
  press() {
    this.heard.get("keydown")?.();
  }
  /** Let some seconds go by. */
  wait(seconds: number) {
    for (let left = Math.round(seconds * 20); left > 0; left--) {
      this.time += 0.05;
      for (const tick of Array.from(this.timers.values())) tick();
    }
  }
}
