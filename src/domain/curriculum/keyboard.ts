/** The keys lessons teach, by row, on a US QWERTY keyboard. */
export const KEY_ROWS = ["qwertyuiop", "asdfghjkl;", "zxcvbnm,./"];

/** The same keys and Space, in one string. */
export const ALL_KEYS = `${KEY_ROWS.join("")} `;

export type Finger = {
	hand: "left" | "right" | "either";
	name: "little" | "ring" | "middle" | "pointing" | "thumb";
};

const FINGER_KEYS: [Finger["hand"], Finger["name"], string][] = [
	["left", "little", "qaz"],
	["left", "ring", "wsx"],
	["left", "middle", "edc"],
	["left", "pointing", "rfvtgb"],
	["right", "pointing", "yhnujm"],
	["right", "middle", "ik,"],
	["right", "ring", "ol."],
	["right", "little", "p;/"],
	["either", "thumb", " "],
];

export function fingerFor(char: string): Finger | null {
	const key = char.toLowerCase();
	const found = FINGER_KEYS.find(([, , keys]) => keys.includes(key));
	return found ? { hand: found[0], name: found[1] } : null;
}

/** Every key a finger presses. Both thumbs share Space. */
export function keysFor(hand: "left" | "right", name: Finger["name"]) {
	const found = FINGER_KEYS.find(
		([keyHand, keyName]) =>
			keyName === name && (keyHand === hand || keyHand === "either"),
	);
	return found?.[2] ?? "";
}

export function describeFinger({ hand, name }: Finger) {
	return hand === "either" ? name : `${hand} ${name} finger`;
}

const KEY_NAMES: Record<string, string> = {
	" ": "Space",
	";": "; (semicolon)",
	",": ", (comma)",
	".": ". (dot)",
};

/** Marks are hard to tell apart in a sentence, so they come with a name. */
export function keyLabel(char: string) {
	return KEY_NAMES[char] ?? char.toUpperCase();
}
