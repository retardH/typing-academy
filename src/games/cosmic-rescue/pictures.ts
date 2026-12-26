import { gameFont, INK, type Size } from "#/games/shared/pictures";

export const SHIP = { x: 150, y: 360, size: 190 };
export const RING: Size = { width: 260, height: 260 };
export const FLAME: Size = { width: 90, height: 50 };
export const STAR: Size = { width: 10, height: 10 };
/** Room for the longest word, with the bracket round it. */
export const LABEL: Size = { width: 320, height: 124 };

export const ROCK_COLOURS: [string, string] = ["#8a624a", "#b98a6c"];
export const SHIELD_COLOURS: [string, string] = ["#7cc7f2", "#dcf2ff"];
export const CELL_COLOURS: [string, string] = ["#fbcb45", "#fff0b8"];

/** What words are written on. */
export const PLATES = { open: "#fbf7ec", locked: "#fbcb45" };
const LABEL_HEIGHT = 84;
const PADDING = 22;

/** The word on a plain plate. A locked one is yellow, with a bracket round it. */
export function paintLabel(
	context: CanvasRenderingContext2D,
	{ text, typed, locked }: { text: string; typed: number; locked: boolean },
) {
	context.clearRect(0, 0, LABEL.width, LABEL.height);
	context.font = gameFont(58);
	const textWidth = context.measureText(text).width;
	const width = textWidth + PADDING * 2;
	const left = (LABEL.width - width) / 2;
	const top = (LABEL.height - LABEL_HEIGHT) / 2;

	context.fillStyle = locked ? PLATES.locked : PLATES.open;
	context.beginPath();
	context.roundRect(left, top, width, LABEL_HEIGHT, 20);
	context.fill();

	if (locked) {
		context.strokeStyle = PLATES.locked;
		context.lineWidth = 7;
		context.lineCap = "round";
		context.lineJoin = "round";
		const edge = 13;
		const arm = 20;
		for (const [x, inward] of [
			[left - edge, 1],
			[left + width + edge, -1],
		]) {
			context.beginPath();
			context.moveTo(x + arm * inward, top - edge);
			context.lineTo(x, top - edge);
			context.lineTo(x, top + LABEL_HEIGHT + edge);
			context.lineTo(x + arm * inward, top + LABEL_HEIGHT + edge);
			context.stroke();
		}
	}

	// Typed letters fade, so that the next one stands out.
	const done = text.slice(0, typed);
	const baseline = LABEL.height / 2 + 17;
	context.fillStyle = INK;
	context.globalAlpha = 0.4;
	context.fillText(done, left + PADDING, baseline);
	context.globalAlpha = 1;
	context.fillText(
		text.slice(typed),
		left + PADDING + context.measureText(done).width,
		baseline,
	);
}

export function paintRing(context: CanvasRenderingContext2D) {
	context.strokeStyle = SHIELD_COLOURS[0];
	context.lineWidth = 9;
	context.fillStyle = "#7cc7f226";
	context.beginPath();
	context.arc(RING.width / 2, RING.height / 2, 122, 0, Math.PI * 2);
	context.fill();
	context.stroke();
}

export function paintFlame(context: CanvasRenderingContext2D) {
	context.fillStyle = "#f58b3d";
	context.fill(new Path2D("M90 3Q28 5 0 25Q28 45 90 47Z"));
	context.fillStyle = "#fbcb45";
	context.fill(new Path2D("M90 13Q52 15 34 25Q52 35 90 37Z"));
}

export function paintStar(context: CanvasRenderingContext2D) {
	context.fillStyle = "#ffffff";
	context.beginPath();
	context.arc(5, 5, 5, 0, Math.PI * 2);
	context.fill();
}
