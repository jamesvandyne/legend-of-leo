import { describe, expect, it } from "vitest";
import { askQuestion, recordMunches, shownAnswers, withLeft } from "../../src/app/answers";
import { text } from "../../src/text";

const room = (target: number) => ({
  rule: { en: text`make ${target}`, ja: text`${target}` },
  isCorrect: (c: string) => +c === target,
  describe: (c: string) => `is ${c}`,
});
const five = room(5);

describe("answers", () => {
  it("records munches in order, right or wrong, with what each answer is", () => {
    let log = askQuestion([], five);
    log = recordMunches(log, [{ type: "munchGood", cell: "5", streak: 1 }], five);
    log = recordMunches(log, [{ type: "munchBad", cell: "4" }, { type: "caught" }], five);
    expect(log).toHaveLength(1);
    expect(log[0].munched).toEqual([
      { cell: "5", right: true, note: "is 5" },
      { cell: "4", right: false, note: "is 4" },
    ]);
  });

  it("lists an answer munched twice once", () => {
    let log = askQuestion([], five);
    log = recordMunches(log, [{ type: "munchGood", cell: "5", streak: 1 }], five);
    log = recordMunches(log, [{ type: "munchGood", cell: "5", streak: 2 }], five);
    expect(log[0].munched).toHaveLength(1);
  });

  it("keeps each question's answers apart", () => {
    let log = askQuestion([], five);
    log = recordMunches(log, [{ type: "munchGood", cell: "5", streak: 1 }], five);
    log = askQuestion(log, room(6));
    log = recordMunches(log, [{ type: "munchBad", cell: "5" }], room(6));
    expect(log.map((g) => g.munched.map((a) => [a.cell, a.right]))).toEqual([[["5", true]], [["5", false]]]);
  });

  it("notes the right answers left on the board, once each, skipping eaten squares and ones munched", () => {
    let log = askQuestion([], five);
    log = recordMunches(log, [{ type: "munchGood", cell: "5", streak: 1 }], five);
    log = withLeft(log, ["", "5", "4", "5"], five);
    expect(log[0].left).toEqual([]);
    const other = { ...five, isCorrect: (c: string) => c === "5" || c === "05" };
    expect(withLeft(askQuestion([], other), ["05", "", "4", "05"], other)[0].left).toEqual([
      { cell: "05", right: true, note: "is 05" },
    ]);
  });

  it("shows only questions with something munched or left", () => {
    let log = askQuestion([], five);
    log = recordMunches(log, [{ type: "munchGood", cell: "5", streak: 1 }], five);
    log = askQuestion(log, room(6));
    expect(shownAnswers(log)).toHaveLength(1);
  });
});
