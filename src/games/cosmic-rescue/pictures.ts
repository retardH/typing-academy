import type { Size } from "#/games/shared/pictures";

export const SHIP = { x: 150, y: 360, size: 190 };
export const RING: Size = { width: 260, height: 260 };
export const FLAME: Size = { width: 90, height: 50 };
export const STAR: Size = { width: 10, height: 10 };

export const ROCK_COLOURS: [string, string] = ["#8a624a", "#b98a6c"];
export const SHIELD_COLOURS: [string, string] = ["#7cc7f2", "#dcf2ff"];
export const CELL_COLOURS: [string, string] = ["#fbcb45", "#fff0b8"];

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
