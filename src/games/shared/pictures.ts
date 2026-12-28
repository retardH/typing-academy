export type Size = { width: number; height: number };

/** Every game is laid out in these units, whatever size it is shown at. */
export const VIEW: Size = { width: 1280, height: 720 };

export const INK = "#2a2433";

/** The page's reading font, which keeps similar letters distinct. */
export const gameFont = (size: number) =>
	`700 ${size}px "Atkinson Hyperlegible Next", sans-serif`;

/** The font of the lessons' screen, where every letter is as wide as a space. */
export const lineFont = (size: number) =>
	`700 ${size}px "Atkinson Hyperlegible Mono", monospace`;

export const BURST: Size = { width: 260, height: 260 };

/** Drops flying out from the middle, in two colours. */
export function paintBurst(
	context: CanvasRenderingContext2D,
	[inner, outer]: [inner: string, outer: string],
) {
	const drops = 10;
	context.translate(BURST.width / 2, BURST.height / 2);
	for (let drop = 0; drop < drops; drop += 1) {
		context.rotate((Math.PI * 2) / drops);
		context.fillStyle = drop % 2 ? outer : inner;
		context.beginPath();
		context.ellipse(0, drop % 2 ? -108 : -86, 11, 20, 0, 0, Math.PI * 2);
		context.fill();
	}
}
