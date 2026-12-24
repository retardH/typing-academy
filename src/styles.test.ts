import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

const css = readFileSync("src/styles.css", "utf8");

function luminance(name: string) {
	const hex = css.match(new RegExp(`--${name}: #([0-9a-f]{6});`))?.[1];
	if (!hex) throw new Error(`No colour called ${name}`);
	const [r, g, b] = [0, 2, 4].map((start) => {
		const channel = Number.parseInt(hex.slice(start, start + 2), 16) / 255;
		return channel <= 0.04045
			? channel / 12.92
			: ((channel + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string) {
	const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y);
	return (light + 0.05) / (dark + 0.05);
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
	expect(contrast(text, background)).toBeGreaterThanOrEqual(4.5);
});

// Focus rings against what is behind them. WCAG AA asks for 3.
test.each([
	["teal", "case"],
	["cap", "teal"],
])("a %s focus ring shows on %s", (ring, background) => {
	expect(contrast(ring, background)).toBeGreaterThanOrEqual(3);
});
