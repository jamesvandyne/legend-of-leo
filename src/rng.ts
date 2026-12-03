/** A source of random numbers in [0, 1), like Math.random. Passed in so
 *  game logic can be tested with fixed sequences. */
export type Rng = () => number;

/** A random element of a non-empty list. */
export function pick<T>(rng: Rng, items: readonly T[]): T {
  return items[Math.floor(rng() * items.length)];
}
