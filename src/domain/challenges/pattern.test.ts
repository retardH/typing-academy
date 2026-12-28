import { expect, test } from "vitest";
import { lessons } from "#/domain/curriculum/lessons";
import { hasBlockedLetters } from "./blocked";
import { pickPattern } from "./pattern";
import { createRandom } from "./random";

function run(keys: string, { longest = 3, weak = "", seed = 1, count = 200 }) {
	const random = createRandom(seed);
	const patterns: string[] = [];
	for (let i = 0; i < count; i += 1)
		patterns.push(
			pickPattern({ keys, weak, longest, previous: patterns.at(-1), random }),
		);
	return patterns;
}

test.each(lessons.slice(1))("follows every rule after lesson $id", ({
	keys,
}) => {
	const problems: string[] = [];
	for (let seed = 0; seed < 50; seed += 1) {
		const patterns = run(keys, { seed });
		patterns.forEach((pattern, index) => {
			const previous = patterns[index - 1] ?? "";
			if ([...pattern].some((char) => char === " " || !keys.includes(char)))
				problems.push(`${pattern}: unknown key`);
			if (pattern.length < 2 || pattern.length > 3)
				problems.push(`${pattern}: wrong length`);
			if (pattern === previous) problems.push(`${pattern}: twice in a row`);
			if (hasBlockedLetters(previous + pattern))
				problems.push(`${previous} ${pattern}: blocked`);
		});
	}
	expect(problems.slice(0, 5)).toEqual([]);
});

test("weak keys come up more often", () => {
	const count = (weak: string) =>
		run(lessons[16].keys, { weak }).filter((text) => /[qz]/.test(text)).length;
	expect(count("qz")).toBeGreaterThan(count("") * 1.5);
});
