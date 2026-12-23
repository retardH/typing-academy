import { expect, test } from "vitest";
import {
	accuracy,
	combineResults,
	mergeKeyAttempts,
	weakKeys,
	wordsPerMinute,
} from "./stats";

const attempts = (hits: number, misses: number) => [
	...Array<boolean>(hits).fill(true),
	...Array<boolean>(misses).fill(false),
];

test("accuracy counts every key pressed", () => {
	expect(accuracy({ correct: 17, mistakes: 3 })).toBe(0.85);
	expect(accuracy({ correct: 0, mistakes: 4 })).toBe(0);
	expect(accuracy({ correct: 0, mistakes: 0 })).toBeNull();
});

test("WPM uses five characters per word", () => {
	expect(wordsPerMinute({ correct: 100, activeMs: 60_000 })).toBe(20);
	expect(wordsPerMinute({ correct: 50, activeMs: 30_000 })).toBe(20);
});

test("WPM is hidden for short sessions", () => {
	expect(wordsPerMinute({ correct: 20, activeMs: 9_999 })).toBeNull();
	expect(wordsPerMinute({ correct: 0, activeMs: 0 })).toBeNull();
	expect(wordsPerMinute({ correct: 10, activeMs: 10_000 })).toBe(12);
});

test("history keeps the latest 50 attempts and is not changed in place", () => {
	const history = { f: attempts(0, 50) };
	const merged = mergeKeyAttempts(history, { f: attempts(45, 0), j: [true] });
	expect(merged.f).toHaveLength(50);
	expect(merged.f.filter(Boolean)).toHaveLength(45);
	expect(merged.j).toEqual([true]);
	expect(history.f).toEqual(attempts(0, 50));
});

test("weak keys need enough attempts and come weakest first", () => {
	expect(
		weakKeys({
			a: attempts(17, 3),
			b: attempts(5, 5),
			c: attempts(18, 2),
			d: attempts(0, 9),
		}),
	).toEqual(["b", "a"]);
});

test("combining results adds everything up", () => {
	const part = {
		correct: 4,
		mistakes: 1,
		completedTargets: 2,
		activeMs: 6_000,
		keyAttempts: { f: [true, false] },
	};
	expect(combineResults([part, part])).toEqual({
		correct: 8,
		mistakes: 2,
		completedTargets: 4,
		activeMs: 12_000,
		keyAttempts: { f: [true, false, true, false] },
	});
	expect(combineResults([]).correct).toBe(0);
});
