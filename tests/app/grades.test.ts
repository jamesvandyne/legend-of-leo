import { describe, expect, it } from "vitest";
import { toggleGrade } from "../../src/app/grades";

const available = [1, 2, 3];

describe("toggleGrade", () => {
  it("adds a grade, keeping the list in order", () => {
    expect(toggleGrade([3], 1, available)).toEqual([1, 3]);
  });

  it("removes a selected grade", () => {
    expect(toggleGrade([1, 2], 1, available)).toEqual([2]);
  });

  it("keeps the last selected grade", () => {
    const selected = [2];
    expect(toggleGrade(selected, 2, available)).toBe(selected);
  });

  it("ignores grades without data", () => {
    const selected = [1];
    expect(toggleGrade(selected, 5, available)).toBe(selected);
  });
});
