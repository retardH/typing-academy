import { gameFont, INK, type Size } from "#/games/shared/pictures";

/** The pads and their letters, drawn from code so that they are always sharp. */

/** Room for a flower, which is larger than a leaf. */
export const PAD: Size = { width: 220, height: 220 };
const MIDDLE = PAD.width / 2;

export const PAD_COLOURS = {
	leaf: { body: "#b9e58f", edge: "#7dbb5b" },
	next: { body: "#fbcb45", edge: "#d19a1c" },
	petals: { body: "#fbd3e6", edge: "#e79ac0" },
};

/** Round the middle of `PAD`: a leaf. Its notch is small, to stay clear of the letter. */
export const LEAF_PATH = "M142 69L148 49A72 72 0 1 0 160 58Z";
const PETALS = 10;

export type PadLook = {
	kind: "leaf" | "flower";
	/** Empty once the frog has been there. */
	letter: string;
	/** The one to type now. It is yellow. */
	isNext: boolean;
};

export function paintPad(
	context: CanvasRenderingContext2D,
	{ kind, letter, isNext }: PadLook,
) {
	const { leaf, next, petals } = PAD_COLOURS;
	const { body, edge } = isNext ? next : leaf;
	if (kind === "flower") {
		paintPetals(context, petals.edge, 7);
		paintPetals(context, petals.body, 0);
		paintCircle(context, 66, edge, 5);
		paintCircle(context, 66, body, 0);
	} else {
		const path = new Path2D(LEAF_PATH);
		context.save();
		context.translate(0, 8);
		context.fillStyle = edge;
		context.fill(path);
		context.restore();
		context.fillStyle = body;
		context.fill(path);
	}
	if (!letter) return;
	context.font = gameFont(78);
	context.textAlign = "center";
	context.fillStyle = INK;
	// One baseline for all, so that a comma sits low, as it does in a line.
	const capHeight = context.measureText("H").actualBoundingBoxAscent;
	context.fillText(letter.toUpperCase(), MIDDLE, MIDDLE + capHeight / 2);
}

function paintCircle(
	context: CanvasRenderingContext2D,
	radius: number,
	colour: string,
	drop: number,
) {
	context.fillStyle = colour;
	context.beginPath();
	context.arc(MIDDLE, MIDDLE + drop, radius, 0, Math.PI * 2);
	context.fill();
}

function paintPetals(
	context: CanvasRenderingContext2D,
	colour: string,
	drop: number,
) {
	context.fillStyle = colour;
	for (let petal = 0; petal < PETALS; petal += 1) {
		context.save();
		context.translate(MIDDLE, MIDDLE + drop);
		context.rotate((petal * Math.PI * 2) / PETALS);
		context.beginPath();
		context.ellipse(0, -68, 24, 32, 0, 0, Math.PI * 2);
		context.fill();
		context.restore();
	}
}

/** Two rings on the water. */
export function paintRipple(context: CanvasRenderingContext2D) {
	context.strokeStyle = "#ffffff";
	for (const [radius, width] of [
		[82, 6],
		[102, 4],
	]) {
		context.lineWidth = width;
		context.beginPath();
		context.arc(MIDDLE, MIDDLE, radius, 0, Math.PI * 2);
		context.stroke();
	}
}
