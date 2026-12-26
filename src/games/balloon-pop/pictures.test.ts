import { expect, test } from "vitest";
import { INK } from "#/games/shared/pictures";
import { contrast } from "#/lib/contrast";
import { BALLOON_COLOURS } from "./pictures";

// WCAG AAA asks for 7.
test.each(BALLOON_COLOURS)("letters stand out on $body", ({ body }) => {
	expect(contrast(INK, body)).toBeGreaterThanOrEqual(7);
});
