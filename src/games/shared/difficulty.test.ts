import { expect, test } from "vitest";
import { nextStep } from "./difficulty";

test.each([
	["a good wave steps up", 1, 19, 1, 2],
	["a fair wave stays", 1, 18, 2, 1],
	["80% is still fair", 1, 8, 2, 1],
	["a poor wave steps down", 1, 7, 3, 0],
	["the first step is the lowest", 0, 1, 9, 0],
	["the last step is the highest", 4, 9, 0, 4],
	["a wave with no typing stays", 2, 0, 0, 2],
])("%s", (_name, step, correct, mistakes, expected) => {
	expect(nextStep(step, correct, mistakes)).toBe(expected);
});
