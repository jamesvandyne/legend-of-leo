import type { Rng } from "../rng";
import type { Bilingual } from "../text";

/** One question a room can ask, such as "multiples of 3". */
export interface Question {
  /** Identifies the question, so the next room can avoid repeating it. */
  key: string;
  /** The instruction shown above the grid. */
  rule: Bilingual;
  isCorrect(cell: string): boolean;
  /** Why a wrong answer is wrong. */
  explainWrong(cell: string): Bilingual;
  /** What an answer really is, shown after the room to reinforce it: the
   *  reading asked for or a kanji's readings, or a sum's result ("= 13"). */
  describe(cell: string): string;
  /** A random answer that is correct. */
  correctAnswer(rng: Rng): string;
  /** A random answer that is wrong. */
  wrongAnswer(rng: Rng): string;
}

/** A kind of room, such as kanji readings or multiples. Add a new kind by
 *  writing one of these; generateRoom() does the rest. */
export interface RoomKind<Options = void> {
  id: string;
  question(options: Options, rng: Rng): Question;
}

/** A room ready to play: the question plus the answers on each square. */
export interface RoomContent {
  key: string;
  rule: Bilingual;
  cells: string[];
  isCorrect(cell: string): boolean;
  explainWrong(cell: string): Bilingual;
  describe(cell: string): string;
}
