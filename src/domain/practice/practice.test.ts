import { expect, test } from "vitest";
import { lessons } from "#/domain/curriculum/lessons";
import {
	hasWordsFor,
	type Practice,
	practiceLines,
	weakLearnedKeys,
} from "./practice";
import { createTimer, formatTime } from "./timer";

function take(practice: Practice, count: number, seed = 1) {
	const lines = practiceLines(practice, seed);
	return Array.from({ length: count }, () => lines.next().value);
}

test.each<[Practice, string]>([
	[{ kind: "keys", keys: "ae" }, "ae "],
	[{ kind: "keys", keys: ";" }, "; "],
	[{ kind: "words", learned: "asdfjkl; " }, "asdfjkl; "],
	[{ kind: "weak", learned: "asdfjkl; ", weak: "k;" }, "asdfjkl; "],
])("%o never runs out or strays from its keys", (practice, allowed) => {
	const text = take(practice, 200).join("");
	expect([...text].filter((char) => !allowed.includes(char))).toEqual([]);
});

test("weak keys come up more often than others", () => {
	const text = take(
		{ kind: "weak", learned: lessons[10].keys, weak: "q" },
		100,
	).join("");
	const count = (key: string) => text.split(key).length - 1;
	expect(count("q")).toBeGreaterThan(count("a") * 1.5);
});

test("a new seed gives new lines", () => {
	const words: Practice = { kind: "words", learned: lessons[16].keys };
	expect(take(words, 5, 1)).not.toEqual(take(words, 5, 2));
});

test("words need lesson 4", () => {
	expect(hasWordsFor("")).toBe(false);
	expect(hasWordsFor(lessons[2].keys)).toBe(false);
	expect(hasWordsFor(lessons[3].keys)).toBe(true);
});

test("weak keys leave out Space and keys not learned", () => {
	const missed = Array(10).fill(false);
	const history = {
		f: missed,
		j: Array(10).fill(true),
		" ": missed,
		q: missed,
	};
	expect(weakLearnedKeys(history, "fj ")).toBe("f");
});

test("the timer counts only while running", () => {
	const timer = createTimer(60_000);
	expect(timer.left(5_000)).toBe(60_000);
	timer.start(10_000);
	timer.start(15_000);
	expect(timer.left(20_000)).toBe(50_000);
	timer.stop(20_000);
	expect(timer.left(90_000)).toBe(50_000);
	timer.start(100_000);
	expect(timer.left(200_000)).toBe(0);
	expect([60_000, 9_001, 1, 0].map(formatTime)).toEqual([
		"1:00",
		"0:10",
		"0:01",
		"0:00",
	]);
});
