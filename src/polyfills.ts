// Fills in the few newer built-ins the game uses, for old iPads stuck on
// iOS 12 (Safari 12). The build lowers syntax; these are library calls it
// can't lower. Imported first in main.ts, before any module that uses them.

if (!Array.prototype.at) {
  Object.defineProperty(Array.prototype, "at", {
    configurable: true,
    writable: true,
    value: function at<T>(this: T[], index: number): T | undefined {
      const i = Math.trunc(index) || 0;
      return this[i < 0 ? this.length + i : i];
    },
  });
}

// Safari 14
if (!Element.prototype.replaceChildren) {
  Object.defineProperty(Element.prototype, "replaceChildren", {
    configurable: true,
    writable: true,
    value: function replaceChildren(this: Element, ...nodes: (Node | string)[]) {
      this.textContent = "";
      this.append(...nodes);
    },
  });
}

// Safari 12.1 (iOS 12.2)
if (!Object.fromEntries) {
  Object.defineProperty(Object, "fromEntries", {
    configurable: true,
    writable: true,
    value: (entries: Iterable<readonly [PropertyKey, unknown]>) => {
      const o: Record<PropertyKey, unknown> = {};
      for (const [k, v] of entries) o[k] = v;
      return o;
    },
  });
}

export {};
