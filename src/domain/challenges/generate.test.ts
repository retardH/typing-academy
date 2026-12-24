import { describe, expect, test } from "vitest";
import { lessonKeys } from "#/domain/curriculum/key-order";
import { hasBlockedLetters } from "./blocked";
import { generateLines, MAX_LINE_LENGTH, wordsFor } from "./generate";
import { WORDS } from "./words";

const RUNS = 1000;
const isWord = (item: string) => WORDS.includes(item);

describe.each(lessonKeys)("lesson $id", ({ keys, newKeys }) => {
	test.each(["patterns", "words"] as const)("%s follow every rule", (kind) => {
		// Collected and checked once, since an expect per run is slow.
		const problems = new Set<string>();
		for (let seed = 0; seed < RUNS; seed += 1) {
			const lines = generateLines({
				kind,
				keys,
				focus: newKeys,
				lines: 4,
				seed,
			});
			const report = (problem: string) =>
				problems.add(`${problem}, seed ${seed}: ${lines.join(" | ")}`);

			if (lines.length !== 4) report("wrong number of lines");
			for (const line of lines) {
				if ([...line].some((char) => !keys.includes(char)))
					report("unknown key");
				if (line.length > MAX_LINE_LENGTH) report("line too long");
				if (line !== line.trim() || line === "") report("stray space");
			}
			const text = lines.join("");
			// Words cannot promise this: none of them holds a semicolon.
			const unused = [...newKeys].some((key) => !text.includes(key));
			if (kind === "patterns" && unused) report("key unused");

			const items = lines.join(" ").split(" ");
			items.forEach((item, index) => {
				if (isWord(item) && kind === "words") {
					if (items.slice(Math.max(0, index - 5), index).includes(item))
						report("word repeated");
					return;
				}
				if (hasBlockedLetters(item)) report("blocked letters");
				if (item === items[index - 1] && item === items[index - 2])
					report("three in a row");
			});
		}
		expect([...problems].slice(0, 5)).toEqual([]);
	});
});

test("the same seed gives the same exercise", () => {
	const make = (seed: number) =>
		generateLines({ kind: "words", keys: "asdfjkl; ", lines: 3, seed });
	expect(make(7)).toEqual(make(7));
	expect(make(7)).not.toEqual(make(8));
});

test("real words start at lesson 4", () => {
	const counts = lessonKeys.map(({ keys }) => wordsFor(keys).length);
	expect(counts.slice(0, 3)).toEqual([0, 0, 0]);
	expect(counts[3]).toBeGreaterThanOrEqual(12);
	expect(counts[16]).toBe(WORDS.length);
});

test("words are mixed with patterns when few fit", () => {
	const items = generateLines({
		kind: "words",
		keys: "asdl",
		lines: 4,
		seed: 1,
	}).flatMap((line) => line.split(" "));
	expect(items.some(isWord)).toBe(true);
	expect(items.every(isWord)).toBe(false);
});

test("word length can be limited", () => {
	const { keys } = lessonKeys[17];
	const items = generateLines({
		kind: "words",
		keys,
		lines: 5,
		seed: 1,
		wordLength: [2, 3],
	}).flatMap((line) => line.split(" "));
	expect(items.filter((item) => item.length > 3)).toEqual([]);
});

test("a single key still makes an exercise", () => {
	const lines = generateLines({
		kind: "patterns",
		keys: "a",
		lines: 3,
		seed: 1,
	});
	expect(lines).toHaveLength(3);
	expect(() =>
		generateLines({ kind: "patterns", keys: " ", lines: 1, seed: 1 }),
	).toThrow();
});
