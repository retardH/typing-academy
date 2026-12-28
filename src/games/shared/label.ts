import { gameFont, INK, type Size } from "./pictures";

/** Room for the longest word, with the bracket round it. */
export const LABEL: Size = { width: 320, height: 124 };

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
