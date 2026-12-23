import type { KeyAttempts, SessionResult } from "#/domain/typing/session";

const MIN_WPM_MS = 10_000;
const HISTORY_LENGTH = 50;
const MIN_ATTEMPTS = 10;
const WEAK_MISS_RATE = 0.15;

/** From 0 to 1, or null when nothing was typed. */
export function accuracy({
	correct,
	mistakes,
}: Pick<SessionResult, "correct" | "mistakes">): number | null {
	const total = correct + mistakes;
	return total === 0 ? null : correct / total;
}

/** Null when the session was too short for a fair figure. */
export function wordsPerMinute({
	correct,
	activeMs,
}: Pick<SessionResult, "correct" | "activeMs">): number | null {
	if (activeMs < MIN_WPM_MS) return null;
	return correct / 5 / (activeMs / 60_000);
}

/** Adds a session to a learner's history, keeping only recent attempts. */
export function mergeKeyAttempts(
	history: KeyAttempts,
	latest: KeyAttempts,
): KeyAttempts {
	const merged = { ...history };
	for (const [key, attempts] of Object.entries(latest)) {
		merged[key] = [...(history[key] ?? []), ...attempts].slice(-HISTORY_LENGTH);
	}
	return merged;
}

/** Keys often missed on the first try, weakest first. */
export function weakKeys(history: KeyAttempts): string[] {
	return Object.entries(history)
		.filter(([, attempts]) => attempts.length >= MIN_ATTEMPTS)
		.map(([key, attempts]) => ({
			key,
			missRate: attempts.filter((hit) => !hit).length / attempts.length,
		}))
		.filter(({ missRate }) => missRate >= WEAK_MISS_RATE)
		.sort((a, b) => b.missRate - a.missRate)
		.map(({ key }) => key);
}

/** Adds up the parts of one activity. */
export function combineResults(results: SessionResult[]): SessionResult {
	const total: SessionResult = {
		correct: 0,
		mistakes: 0,
		completedTargets: 0,
		activeMs: 0,
		keyAttempts: {},
	};
	for (const result of results) {
		total.correct += result.correct;
		total.mistakes += result.mistakes;
		total.completedTargets += result.completedTargets;
		total.activeMs += result.activeMs;
		total.keyAttempts = mergeKeyAttempts(total.keyAttempts, result.keyAttempts);
	}
	return total;
}
