import { generateLines, wordsFor } from "#/domain/challenges/generate";
import { weakKeys } from "#/domain/stats/stats";
import type { KeyAttempts } from "#/domain/typing/session";

const BATCH = 10;
const ENOUGH_WORDS = 12;

export type Practice =
	/** Letters from the keys the learner picked. */
	| { kind: "keys"; keys: string }
	/** Real words from every key they have learned. */
	| { kind: "words"; learned: string }
	/** Letters and words that lean on the keys they often miss. */
	| { kind: "weak"; learned: string; weak: string };

export function hasWordsFor(learned: string) {
	return wordsFor(learned).length >= ENOUGH_WORDS;
}

/** The learner's often-missed keys. Space is in every line already. */
export function weakLearnedKeys(history: KeyAttempts, learned: string) {
	return weakKeys(history)
		.filter((key) => key !== " " && learned.includes(key))
		.join("");
}

/** Lines without end. Stop asking when the practice is over. */
export function* practiceLines(
	practice: Practice,
	seed: number,
): Generator<string, never> {
	for (let batch = 0; ; batch += 1) {
		const options = { lines: BATCH, seed: seed + batch };
		if (practice.kind === "keys") {
			yield* generateLines({
				...options,
				kind: "patterns",
				keys: practice.keys,
			});
		} else if (practice.kind === "words") {
			yield* generateLines({
				...options,
				kind: "words",
				keys: practice.learned,
			});
		} else {
			const letters = { keys: practice.learned, focus: practice.weak };
			const patterns = generateLines({
				...options,
				...letters,
				kind: "patterns",
			});
			const words = generateLines({ ...options, ...letters, kind: "words" });
			for (const [index, line] of patterns.entries()) {
				yield line;
				yield words[index];
			}
		}
	}
}
