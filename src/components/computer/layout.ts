/** Drawing units for one key. */
export const UNIT = 60;

/** All other sizes are in keys: 1 is the width of a letter key. */
export const BOARD_WIDTH = 15;
export const BOARD_HEIGHT = 4;

export type Key = {
	code: string;
	label: string;
	/** The character lessons use, or null for keys that are only for show. */
	char: string | null;
	x: number;
	y: number;
	width: number;
};

const PUNCTUATION_CODES: Record<string, string> = {
	";": "Semicolon",
	",": "Comma",
	".": "Period",
	"/": "Slash",
};

const letters = (chars: string): Omit<Key, "x" | "y">[] =>
	[...chars].map((char) => ({
		code: PUNCTUATION_CODES[char] ?? `Key${char.toUpperCase()}`,
		label: char.toUpperCase(),
		char,
		width: 1,
	}));

const other = (code: string, label: string, width: number) => ({
	code,
	label,
	char: null,
	width,
});

const ROWS: Omit<Key, "x" | "y">[][] = [
	[
		other("Tab", "tab", 1.5),
		...letters("qwertyuiop"),
		other("BracketLeft", "[", 1),
		other("BracketRight", "]", 1),
		other("Backslash", "\\", 1.5),
	],
	[
		other("CapsLock", "caps", 1.75),
		...letters("asdfghjkl;"),
		other("Quote", "'", 1),
		other("Enter", "enter", 2.25),
	],
	[
		other("ShiftLeft", "shift", 2.25),
		...letters("zxcvbnm,./"),
		other("ShiftRight", "shift", 2.75),
	],
	[
		other("ControlLeft", "", 1.25),
		other("AltLeft", "", 1.25),
		other("MetaLeft", "", 1.25),
		{ code: "Space", label: "space", char: " ", width: 6.25 },
		other("MetaRight", "", 1.25),
		other("AltRight", "", 1.25),
		other("ControlRight", "", 2.5),
	],
];

export const KEYS: Key[] = ROWS.flatMap((row, y) => {
	let x = 0;
	return row.map((key) => {
		const placed = { ...key, x, y };
		x += key.width;
		return placed;
	});
});
