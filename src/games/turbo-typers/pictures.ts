import { PLATES } from "#/games/shared/label";
import { gameFont, INK, lineFont, type Size } from "#/games/shared/pictures";

/** Room for the longest line, and the one after it. */
export const BOARD: Size = { width: 900, height: 196 };
export const FINISH: Size = { width: 48, height: 366 };
export const DASH: Size = { width: 90, height: 8 };

/** One letter or space. All are as wide, so the marker never changes size. */
export const CELL = 42;
/** Behind the next key, as in lessons. After a mistake it is red, with a bar below. */
export const MARKERS = { next: "#fbcb45", missed: "#ffb8ad" };
const MISSED_BAR = "#bd3f2e";

const BASELINE = 90;
const COMING_BASELINE = 166;

/** Middle of a letter, from the left of the board. */
export function cellX(text: string, index: number) {
	return BOARD.width / 2 + (index - (text.length - 1) / 2) * CELL;
}

export function paintBoard(context: CanvasRenderingContext2D) {
	context.fillStyle = PLATES.open;
	context.beginPath();
	context.roundRect(0, 0, BOARD.width, BOARD.height, 28);
	context.fill();
}

/** A flat box, the same for a letter and a space. */
function paintMarker(
	context: CanvasRenderingContext2D,
	x: number,
	missed: boolean,
) {
	const left = x - CELL / 2;
	context.fillStyle = missed ? MARKERS.missed : MARKERS.next;
	context.beginPath();
	context.roundRect(left, 32, CELL, 78, 7);
	context.fill();
	if (!missed) return;
	context.fillStyle = MISSED_BAR;
	context.fillRect(left, 114, CELL, 5);
}

type Line = {
	text: string;
	typed: number;
	/** The next key was just missed. */
	missed: boolean;
	/** The line after this one. Null for the last of a lap. */
	next: string | null;
};

/** The words on the board, with a marker behind the next key. */
export function paintLine(
	context: CanvasRenderingContext2D,
	{ text, typed, missed, next }: Line,
) {
	context.clearRect(0, 0, BOARD.width, BOARD.height);
	paintMarker(context, cellX(text, typed), missed);
	context.textAlign = "center";
	context.fillStyle = INK;
	context.font = lineFont(62);
	for (const [index, char] of [...text].entries()) {
		// Typed letters fade, so that the next one stands out.
		context.globalAlpha = index < typed ? 0.4 : 1;
		context.fillText(char, cellX(text, index), BASELINE);
	}
	context.globalAlpha = 1;
	if (next) paintComing(context, next);
	else paintFlag(context);
}

/** Between laps: what has just happened, and the first line of the next lap. */
export function paintNotice(
	context: CanvasRenderingContext2D,
	{ notice, coming }: { notice: string; coming: string | null },
) {
	context.clearRect(0, 0, BOARD.width, BOARD.height);
	context.textAlign = "center";
	context.fillStyle = INK;
	context.font = gameFont(62);
	context.fillText(notice, BOARD.width / 2, coming ? BASELINE : 118);
	if (coming) paintComing(context, coming);
}

function paintComing(context: CanvasRenderingContext2D, text: string) {
	context.font = lineFont(34);
	context.fillText(text, BOARD.width / 2, COMING_BASELINE);
}

/** Instead of a next line: the line across the road is what comes next. */
function paintFlag(context: CanvasRenderingContext2D) {
	const size = 12;
	const columns = 12;
	const left = (BOARD.width - size * columns) / 2;
	for (let column = 0; column < columns; column += 1)
		for (const row of [0, 1]) {
			context.fillStyle = (row + column) % 2 ? INK : "#ffffff";
			context.fillRect(left + column * size, 142 + row * size, size, size);
		}
}

/** A chequered line across the road. */
export function paintFinish(context: CanvasRenderingContext2D) {
	const size = FINISH.width / 2;
	for (let row = 0; row * size < FINISH.height; row += 1)
		for (const column of [0, 1]) {
			context.fillStyle = (row + column) % 2 ? INK : "#ffffff";
			context.fillRect(column * size, row * size, size, size);
		}
}

export function paintDash(context: CanvasRenderingContext2D) {
	context.fillStyle = "#fafafa";
	context.beginPath();
	context.roundRect(0, 0, DASH.width, DASH.height, 4);
	context.fill();
}
