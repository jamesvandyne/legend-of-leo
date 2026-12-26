// Matches what the state lists (monsters, gems, rocks...) with things in the
// scene, and uses a thing again when its owner has gone.

import type { Group, Object3D } from "three";

export interface Kept {
  readonly group: Object3D;
}

/** Give each item its own thing, made by `make` for its look, and hide the
 *  things nobody has. */
export function keeper<Item extends { readonly id: number }, Look extends string, Thing extends Kept>(
  parent: Group,
  lookOf: (item: Item) => Look,
  make: (look: Look) => Thing,
) {
  const shown = new Map<number, { look: Look; thing: Thing }>();
  const spare: { look: Look; thing: Thing }[] = [];
  return (items: readonly Item[], pose: (thing: Thing, item: Item) => void) => {
    shown.forEach((entry, id) => {
      if (items.some((i) => i.id === id)) return;
      entry.thing.group.visible = false;
      spare.push(entry);
      shown.delete(id);
    });
    for (const item of items) {
      let entry = shown.get(item.id);
      if (!entry) {
        const look = lookOf(item);
        const at = spare.findIndex((s) => s.look === look);
        entry = at < 0 ? { look, thing: make(look) } : spare.splice(at, 1)[0];
        if (at < 0) parent.add(entry.thing.group);
        entry.thing.group.visible = true;
        shown.set(item.id, entry);
      }
      pose(entry.thing, item);
    }
  };
}
