import { expect, test } from "vitest";
import { lessons } from "#/domain/curriculum/lessons";
import { hasBlockedLetters } from "./blocked";
import { createRandom } from "./random";
import { pickSingle } from "./single";
import { WORDS } from "./words";

/** Many picks in a row, with the last two still on screen. */
function run(keys: string, { longest = 6, weak = "", seed = 1, count = 200 }) {
	const random = createRandom(seed);
	const items: string[] = [];
	for (let i = 0; i < count; i += 1)
		items.push(
			pickSingle({
				keys,
				weak,
				longest,
				shown: items.slice(-2),
				recent: items.slice(-5),
				random,
			}),
		);
	return items;
}

test.each(lessons)("follows every rule after lesson $id", ({ keys }) => {
	const problems: string[] = [];
	for (let seed = 0; seed < 50; seed += 1) {
		const items = run(keys, { longest: 4, seed });
		items.forEach((item, index) => {
			if ([...item].some((char) => char === " " || !keys.includes(char)))
				problems.push(`${item}: unknown key`);
			if (item.length > 4) problems.push(`${item}: too long`);
			if (!WORDS.includes(item) && hasBlockedLetters(item))
				problems.push(`${item}: blocked`);
			// Two keys cannot give three different first letters.
			const starts = items.slice(Math.max(0, index - 2), index);
			if (keys.length > 4 && starts.some((other) => other[0] === item[0]))
				problems.push(`${item}: same first letter`);
		});
	}
	expect(problems.slice(0, 5)).toEqual([]);
});

test("words and codes are mixed when few words fit", () => {
	const isWord = (item: string) => WORDS.includes(item);
	const early = run(lessons[3].keys, { longest: 3 });
	expect(early.some(isWord)).toBe(true);
	expect(early.every(isWord)).toBe(false);
	expect(run(lessons[16].keys, { longest: 6 }).every(isWord)).toBe(true);
});

test("words with weak keys come up more often", () => {
	const count = (weak: string) =>
		run(lessons[16].keys, { weak }).filter((word) => /[qz]/.test(word)).length;
	expect(count("qz")).toBeGreaterThan(count("") * 2);
});
