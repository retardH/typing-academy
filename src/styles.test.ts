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
	["ink", "paper"],
	["ink", "mist"],
	["ink", "sky"],
	["ink", "sun"],
	["ink", "coral"],
	["ink", "leaf"],
	["ink-soft", "paper"],
	["ink-soft", "mist"],
	["ink-soft", "sky"],
	["leaf-deep", "paper"],
	["coral-deep", "paper"],
	["paper", "grape"],
])("%s text is readable on %s", (text, background) => {
	expect(contrast(text, background)).toBeGreaterThanOrEqual(4.5);
});
