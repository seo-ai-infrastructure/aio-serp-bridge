import { OPENING_WORD_LIMIT } from "./types.js";

export const ANSWER_FIRST_MIN_SCORE = 70;

/** Pass when opening window meets absolute floor or ≥85% of the page’s best passage score. */
export function answerFirstPass(openingScore: number, bestPassageScore: number): boolean {
  if (openingScore >= ANSWER_FIRST_MIN_SCORE) return true;
  if (bestPassageScore <= 0) return openingScore >= ANSWER_FIRST_MIN_SCORE;
  return openingScore >= bestPassageScore * 0.85;
}

export { OPENING_WORD_LIMIT };