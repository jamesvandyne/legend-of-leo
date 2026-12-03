/** School grades with kyōiku kanji. */
export const ALL_GRADES: readonly number[] = [1, 2, 3, 4, 5, 6];

/**
 * The selection after the player taps a grade. Only grades with data can be
 * chosen, and at least one grade always stays selected. Returns the same
 * array when nothing changes.
 */
export function toggleGrade(
  selected: readonly number[],
  grade: number,
  available: readonly number[],
): readonly number[] {
  if (!available.includes(grade)) return selected;
  if (selected.includes(grade)) {
    return selected.length === 1 ? selected : selected.filter((g) => g !== grade);
  }
  return [...selected, grade].sort((a, b) => a - b);
}
