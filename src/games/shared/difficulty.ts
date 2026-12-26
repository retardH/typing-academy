import type { Level } from "#/domain/progress/settings";

export type { Level };
export type Mode = "relaxed" | "adventure";

/** Every game has five steps. An adventure starts here and moves on as usual. */
export const FIRST_STEP: Record<Level, number> = {
	easy: 0,
	medium: 2,
	hard: 4,
};
const LAST_STEP = 4;

const STEP_UP_ACCURACY = 0.95;
const STEP_DOWN_ACCURACY = 0.8;

/** The step for the next wave. A wave with no typing changes nothing. */
export function nextStep(step: number, correct: number, mistakes: number) {
	if (correct + mistakes === 0) return step;
	const score = correct / (correct + mistakes);
	if (score >= STEP_UP_ACCURACY) return Math.min(step + 1, LAST_STEP);
	if (score < STEP_DOWN_ACCURACY) return Math.max(step - 1, 0);
	return step;
}
