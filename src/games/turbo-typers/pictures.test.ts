import { expect, test } from "vitest";
import { MAX_LINE_LENGTH } from "#/domain/challenges/generate";
import { INK } from "#/games/shared/pictures";
import { contrast } from "#/lib/contrast";
import { BOARD, CELL, cellX, MARKERS } from "./pictures";

// WCAG AAA asks for 7.
test.each(
	Object.entries(MARKERS),
)("the next key stands out on the %s marker", (_, face) => {
	expect(contrast(INK, face)).toBeGreaterThanOrEqual(7);
});

test("the longest line fits on the board, in the middle", () => {
	const text = "x".repeat(MAX_LINE_LENGTH);
	const first = cellX(text, 0) - CELL / 2;
	const last = cellX(text, text.length - 1) + CELL / 2;
	expect(first).toBeGreaterThanOrEqual(20);
	expect(last).toBeCloseTo(BOARD.width - first);
});
