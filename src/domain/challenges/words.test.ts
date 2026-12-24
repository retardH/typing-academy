import { expect, test } from "vitest";
import { hasBlockedLetters, isBlockedWord } from "./blocked";
import { WORDS } from "./words";

test("the list holds plain lower-case words, each once", () => {
	expect(WORDS.filter((word) => !/^[a-z]{2,}$/.test(word))).toEqual([]);
	expect(new Set(WORDS).size).toBe(WORDS.length);
});

test("no listed word is blocked", () => {
	expect(WORDS.filter(isBlockedWord)).toEqual([]);
});

test("blocking looks at whole words, but anywhere in random letters", () => {
	expect(isBlockedWord("glass")).toBe(false);
	expect(isBlockedWord("guns")).toBe(true);
	expect(hasBlockedLetters("lass")).toBe(true);
	expect(hasBlockedLetters("fjdk")).toBe(false);
});
