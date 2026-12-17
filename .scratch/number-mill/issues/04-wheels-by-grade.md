# 04: Wheels for each grade

**What to build:** Sum wheels for grade 1 and division wheels from grade 4, with the wheels page showing only what the selected grades are taught.

**Which wheels:** those up to the highest selected grade, like the math rooms.

| From grade | Wheels | Question | Paddles |
|---|---|---|---|
| 1 | Making 5 to 10 | `3 + ? = 8` | one fewer than the total (4 to 9), evenly spaced |
| 2 | Times tables of 2 to 9 | `6 × 7 = ?` | 9 |
| 4 | Dividing by 2 to 9 | `42 ÷ 6 = ?` | 9 |

So 6 wheels in grade 1, 14 in grades 2 and 3, and 22 from grade 4. The page has a heading for each kind, and opens with the newest kind first. Each kind gets its own seal.

**Wrong sacks:**
- **Sums:** other numbers from 1 to one below the total, nearest first. Making 5 has exactly four numbers, so it just fits. Message: "3 + 4 is 7".
- **Division:** other answers from 1 to 9, nearest first. Message: "6 × 8 is 48, not 42".

**Dark paddles** show the part that changes: `3+` on a sum wheel and `42÷` on a division wheel.

**Grain pictures:** `3 + ? = 8` is three grains and five empty spaces. `42 ÷ 6` is 42 grains in rings of six.

**Where to look:** `KINDS` in `src/content/kinds/math.ts` holds the grade each kind starts from. Export that rather than repeating the numbers, in its own commit. The bounds 5 to 10 are `GRADE_1` in `kinds/sums.ts`. Saved keys are `+8` and `/6`.

**Blocked by:** 02, 03

**Status:** done

Design: `../spec.md`

- [x] Tests check the wheels for each highest grade (6, 14, 14, 22, 22, 22), and every fact, sack and grain picture of every wheel.
- [x] No sum question goes above 10, and no division leaves a remainder.
- [x] With only grade 1 selected, the page shows just the sum wheels.
- [x] Lowering the grades hides wheels but keeps what was earned on them.
- [x] Next wheel stays within the wheels shown.
- [x] Wheels with 4 to 8 paddles look right, and the longest question fits at 375px.
- [x] New text is in `strings.ts` in English and Japanese, and the project notes (CLAUDE.md) are up to date, with the mill added to the playtest list.
