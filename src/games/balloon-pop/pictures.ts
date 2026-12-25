/**
 * The balloons and their letters, drawn from code so that they are sharp at
 * any size. All lengths are in the units of `SKY`.
 */
export type Size = { width: number; height: number };

export const SKY: Size = { width: 1280, height: 720 };
/** Includes the string. */
export const BALLOON: Size = { width: 168, height: 240 };
export const LETTER: Size = { width: 140, height: 140 };
export const POP: Size = { width: 260, height: 260 };
/** From the middle of a balloon's picture up to the middle of its round part. */
export const LETTER_RISE = 26;

export const INK = "#2a2433";

/**
 * Pale, so that the letters stand out. Not the finger colours, because a
 * balloon's colour means nothing.
 */
export const BALLOON_COLOURS = [
	{ body: "#f8abd0", edge: "#e07fb0" },
	{ body: "#86dacb", edge: "#4fb7a6" },
	{ body: "#fff3cf", edge: "#e5cf94" },
	{ body: "#c6bff5", edge: "#9d92e0" },
];

type Colours = (typeof BALLOON_COLOURS)[number];

/** Capitals, as on the keys. The page's reading font keeps them distinct. */
export const LETTER_FONT = '700 128px "Atkinson Hyperlegible Next", sans-serif';

export function paintLetter(context: CanvasRenderingContext2D, char: string) {
	context.font = LETTER_FONT;
	context.textAlign = "center";
	context.fillStyle = INK;
	// One baseline for all, so that a comma sits low, as it does in a line.
	const capHeight = context.measureText("H").actualBoundingBoxAscent;
	context.fillText(
		char.toUpperCase(),
		LETTER.width / 2,
		(LETTER.height + capHeight) / 2,
	);
}

export function paintBalloon(
	context: CanvasRenderingContext2D,
	{ body, edge }: Colours,
) {
	const string = new Path2D("M84 200C98 212 70 222 84 238");
	context.strokeStyle = INK;
	context.lineWidth = 3;
	context.lineCap = "round";
	context.stroke(string);

	const knot = new Path2D("M84 184L97 203Q84 197 71 203Z");
	context.fillStyle = edge;
	context.fill(knot);

	const round = new Path2D(
		"M84 190C46 180 3 140 3 86C3 38 39 3 84 3C129 3 165 38 165 86C165 140 122 180 84 190Z",
	);
	context.fill(round);
	// The same shape, moved up and left, leaves a darker lower edge.
	context.save();
	context.clip(round);
	context.translate(-7, -9);
	context.fillStyle = body;
	context.fill(round);
	context.restore();

	context.fillStyle = "#ffffff";
	context.beginPath();
	context.ellipse(38, 42, 9, 20, 0.7, 0, Math.PI * 2);
	context.fill();
}

/** Drops flying out from where a balloon was. */
export function paintPop(
	context: CanvasRenderingContext2D,
	{ body, edge }: Colours,
) {
	const drops = 10;
	context.translate(POP.width / 2, POP.height / 2);
	for (let drop = 0; drop < drops; drop += 1) {
		context.rotate((Math.PI * 2) / drops);
		context.fillStyle = drop % 2 ? body : edge;
		context.beginPath();
		context.ellipse(0, drop % 2 ? -108 : -86, 11, 20, 0, 0, Math.PI * 2);
		context.fill();
	}
}
