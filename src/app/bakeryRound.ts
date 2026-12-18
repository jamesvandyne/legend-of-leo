// A round at the Word Bakery: five orders, each a word to bake from two of
// the buns on the tray, in order.

import { bakeResult, makeTray, wordsByGrade, type BakeResult, type Word } from "../content/words";
import { shuffle, type Rng } from "../rng";
import type { WordResult, WordResults } from "../world/progress";

/** How many orders a round has. */
export const ORDERS = 5;
/** After this many wrong bakes on an order, the first bun is placed for him. */
export const HELP_AFTER = 2;

export interface BakeryRound {
  readonly grade: number;
  readonly orders: readonly Word[];
  /** Which order is up, from 0. */
  readonly at: number;
  readonly tray: readonly string[];
  /** The two places in the oven: a bun, or null while empty. */
  readonly placed: readonly (string | null)[];
  /** Wrong bakes on this order so far. */
  readonly misses: number;
  /** Whether the first bun was placed for him: it stays put. */
  readonly helped: boolean;
  /** Whether this order's word is baked. */
  readonly baked: boolean;
  /** How each order baked so far went: golden if right first time. */
  readonly results: readonly WordResult[];
}

const EMPTY = [null, null] as const;

/** A round of orders from a grade: words not baked yet first, then plain
 *  loaves, then golden ones, in random order within each, none twice. */
export function newBakeryRound(grade: number, results: WordResults, rng: Rng): BakeryRound {
  const words = wordsByGrade[grade] ?? [];
  const group = (r: WordResult | undefined) => shuffle(words.filter((w) => results[w.word] === r), rng);
  const orders = [...group(undefined), ...group("baked"), ...group("golden")].slice(0, ORDERS);
  return { grade, orders, at: 0, tray: makeTray(orders[0], grade, rng), placed: EMPTY, misses: 0, helped: false, baked: false, results: [] };
}

export const currentWord = (round: BakeryRound): Word => round.orders[round.at];

/** The round with a bun from the tray in the first empty place. A bun
 *  already in the oven, a full oven or a baked order changes nothing. */
export function placeBun(round: BakeryRound, bun: string): BakeryRound {
  const free = round.placed.indexOf(null);
  if (round.baked || free < 0 || round.placed.includes(bun) || !round.tray.includes(bun)) return round;
  return { ...round, placed: round.placed.map((p, i) => (i === free ? bun : p)) };
}

/** The round with the bun in oven place `slot` back on the tray, unless it
 *  was placed for him or the word is baked. */
export function takeBack(round: BakeryRound, slot: number): BakeryRound {
  if (round.baked || round.placed[slot] === null || (slot === 0 && round.helped)) return round;
  return { ...round, placed: round.placed.map((p, i) => (i === slot ? null : p)) };
}

/** Whether both places in the oven hold a bun, ready to bake. */
export const isFull = (round: BakeryRound): boolean => !round.placed.includes(null);

/** Bake the two buns in the oven. Right, the word is baked. Otherwise the
 *  buns go back, and after HELP_AFTER misses the first right bun is placed
 *  for him. */
export function bake(round: BakeryRound): { round: BakeryRound; result: BakeResult } {
  const word = currentWord(round);
  const result = bakeResult(word, [round.placed[0]!, round.placed[1]!]);
  if (result.kind === "right")
    return { round: { ...round, baked: true, results: [...round.results, round.misses === 0 ? "golden" : "baked"] }, result };
  const misses = round.misses + 1;
  const helped = round.helped || misses >= HELP_AFTER;
  return { round: { ...round, misses, helped, placed: helped ? [word.word[0], null] : EMPTY }, result };
}

export const isFinished = (round: BakeryRound): boolean => round.baked && round.at === round.orders.length - 1;

/** The round at its next order, or unchanged if this one isn't baked yet or was the last. */
export function nextOrder(round: BakeryRound, rng: Rng): BakeryRound {
  if (!round.baked || isFinished(round)) return round;
  const at = round.at + 1;
  return { ...round, at, tray: makeTray(round.orders[at], round.grade, rng), placed: EMPTY, misses: 0, helped: false, baked: false };
}

/** The grade the bakery opens on: the lowest selected one, or else the
 *  nearest lower grade with words, or else the lowest with words. */
export function bakeryGrade(selected: readonly number[], withWords: readonly number[]): number {
  const lowest = Math.min(...selected);
  return [...withWords].reverse().find((g) => g <= lowest) ?? withWords[0];
}

/** Whether every word of a grade is golden, which earns it a seal. */
export function allGolden(words: readonly Word[], results: WordResults): boolean {
  return words.length > 0 && words.every((w) => results[w.word] === "golden");
}
