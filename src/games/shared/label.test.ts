import { expect, test } from "vitest";
import { contrast } from "#/lib/contrast";
import { PLATES } from "./label";
import { INK } from "./pictures";

// WCAG AAA asks for 7.
test.each(
	Object.entries(PLATES),
)("words stand out on %s plates", (_, plate) => {
	expect(contrast(INK, plate)).toBeGreaterThanOrEqual(7);
});
