import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { contrast } from "#/lib/contrast";

const css = readFileSync("src/styles.css", "utf8");

function colour(name: string) {
	const hex = css.match(new RegExp(`--${name}: (#[0-9a-f]{6});`))?.[1];
	if (!hex) throw new Error(`No colour called ${name}`);
	return hex;
}

// Text on background. WCAG AA asks for 4.5.
test.each([
	["cap", "teal"],
	["ink", "case"],
	["ink", "cap"],
	["ink", "blank"],
	["ink-soft", "case"],
	["ink-soft", "cap"],
	["ink-soft", "blank"],
	["ink", "red"],
	["cap", "teal-deep"],
	["ink", "red-light"],
	["ink", "orange"],
	["ink", "yellow"],
	["ink", "green"],
	["ink", "blue"],
	["ink", "violet"],
	["glow", "screen"],
	["glow-dim", "screen"],
	["screen", "glow"],
	["screen", "red"],
])("%s text is readable on %s", (text, background) => {
	expect(contrast(colour(text), colour(background))).toBeGreaterThanOrEqual(
		4.5,
	);
});

// Focus rings against what is behind them. WCAG AA asks for 3.
test.each([
	["teal", "case"],
	["cap", "teal"],
])("a %s focus ring shows on %s", (ring, background) => {
	expect(contrast(colour(ring), colour(background))).toBeGreaterThanOrEqual(3);
});
