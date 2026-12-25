/**
 * Simple art drawn from code. Task 5.4 replaces it or finishes it.
 * One unit is one game pixel.
 */
export type Paint = (
	colour: string,
	x: number,
	y: number,
	width: number,
	height: number,
) => void;

export const SKY = { width: 320, height: 180 };
export const BALLOON = { width: 28, height: 40 };
export const LETTER = { width: 16, height: 18 };
export const POP_FRAMES = 3;

/** Not the finger colours, because a balloon's colour means nothing. */
export const BALLOON_COLOURS = [
	{ body: "#e87fb4", edge: "#b34f83", shine: "#f9c3dc" },
	{ body: "#43b3a5", edge: "#24786d", shine: "#a5e3da" },
	{ body: "#f3efe2", edge: "#b9ae92", shine: "#ffffff" },
	{ body: "#8b84c9", edge: "#5a5398", shine: "#c9c5ee" },
];

const INK = "#2a2433";
const PAPER = "#fbf7ec";

// Five wide and seven high. Capitals, as on the keys.
const GLYPHS: Record<string, string> = {
	a: ".###. #...# #...# ##### #...# #...# #...#",
	b: "####. #...# #...# ####. #...# #...# ####.",
	c: ".#### #.... #.... #.... #.... #.... .####",
	d: "####. #...# #...# #...# #...# #...# ####.",
	e: "##### #.... #.... ####. #.... #.... #####",
	f: "##### #.... #.... ####. #.... #.... #....",
	g: ".#### #.... #.... #..## #...# #...# .####",
	h: "#...# #...# #...# ##### #...# #...# #...#",
	i: "##### ..#.. ..#.. ..#.. ..#.. ..#.. #####",
	j: "..### ...#. ...#. ...#. ...#. #..#. .##..",
	k: "#...# #..#. #.#.. ##... #.#.. #..#. #...#",
	l: "#.... #.... #.... #.... #.... #.... #####",
	m: "#...# ##.## #.#.# #.#.# #...# #...# #...#",
	n: "#...# ##..# #.#.# #.#.# #..## #...# #...#",
	o: ".###. #...# #...# #...# #...# #...# .###.",
	p: "####. #...# #...# ####. #.... #.... #....",
	q: ".###. #...# #...# #...# #.#.# #..#. .##.#",
	r: "####. #...# #...# ####. #.#.. #..#. #...#",
	s: ".#### #.... #.... .###. ....# ....# ####.",
	t: "##### ..#.. ..#.. ..#.. ..#.. ..#.. ..#..",
	u: "#...# #...# #...# #...# #...# #...# .###.",
	v: "#...# #...# #...# #...# #...# .#.#. ..#..",
	w: "#...# #...# #...# #.#.# #.#.# ##.## #...#",
	x: "#...# #...# .#.#. ..#.. .#.#. #...# #...#",
	y: "#...# #...# .#.#. ..#.. ..#.. ..#.. ..#..",
	z: "##### ....# ...#. ..#.. .#... #.... #####",
	";": "..... .##.. .##.. ..... .##.. .##.. .#...",
	",": "..... ..... ..... ..... .##.. .##.. .#...",
	".": "..... ..... ..... ..... ..... .##.. .##..",
	"/": "....# ....# ...#. ..#.. .#... #.... #....",
};

export const LETTERS = Object.keys(GLYPHS);

/** A letter at twice its size on a plain patch, so any balloon can hold it. */
export function paintLetter(paint: Paint, char: string) {
	paint(PAPER, 1, 0, LETTER.width - 2, LETTER.height);
	paint(PAPER, 0, 1, LETTER.width, LETTER.height - 2);
	for (const [y, row] of GLYPHS[char].split(" ").entries())
		for (const [x, cell] of [...row].entries())
			if (cell === "#") paint(INK, 3 + x * 2, 2 + y * 2, 2, 2);
}

/** Paints an oval, one row at a time. */
function paintOval(
	paint: Paint,
	colour: string,
	[left, top, width, height]: [number, number, number, number],
) {
	for (let row = 0; row < height; row += 1) {
		const fromMiddle = ((row + 0.5) / height) * 2 - 1;
		const half = Math.round((width / 2) * Math.sqrt(1 - fromMiddle ** 2));
		paint(colour, left + width / 2 - half, top + row, half * 2, 1);
	}
}

export function paintBalloon(
	paint: Paint,
	{ body, edge, shine }: (typeof BALLOON_COLOURS)[number],
) {
	paintOval(paint, edge, [0, 0, 28, 31]);
	paintOval(paint, body, [1, 1, 26, 27]);
	paint(shine, 6, 4, 5, 2);
	paint(shine, 4, 6, 3, 4);
	paint(edge, 12, 31, 4, 2);
	paint(edge, 14, 33, 1, 3);
	paint(edge, 13, 36, 1, 2);
	paint(edge, 14, 38, 1, 2);
}

/** Pieces flying out, thinner in each frame. */
export function paintPop(
	paint: Paint,
	{ body, edge }: (typeof BALLOON_COLOURS)[number],
	frame: number,
) {
	const pieces = 8;
	const size = POP_FRAMES + 1 - frame;
	const distance = 6 + frame * 4;
	for (let piece = 0; piece < pieces; piece += 1) {
		const angle = (piece / pieces) * Math.PI * 2;
		paint(
			piece % 2 ? body : edge,
			Math.round(14 + Math.cos(angle) * distance - size / 2),
			Math.round(15 + Math.sin(angle) * distance - size / 2),
			size,
			size,
		);
	}
}

export function paintSky(paint: Paint) {
	paint("#bfe5ee", 0, 0, SKY.width, SKY.height);
	for (const [x, y] of [
		[30, 28],
		[212, 18],
		[138, 62],
		[270, 82],
	]) {
		paint("#e6f6f8", x, y + 5, 44, 7);
		paint("#e6f6f8", x + 8, y, 24, 5);
	}
	paintOval(paint, "#9fd3b0", [-60, 142, 220, 90]);
	paintOval(paint, "#9fd3b0", [170, 148, 220, 90]);
	paintOval(paint, "#84c09a", [60, 158, 210, 70]);
}
