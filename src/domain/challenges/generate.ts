import { hasBlockedLetters } from "./blocked";
import { createRandom, pick, type Random } from "./random";
import { WORDS } from "./words";

/** What fits across the computer's screen. */
export const MAX_LINE_LENGTH = 20;

/** With fewer words than this, patterns are mixed in. */
export const ENOUGH_WORDS = 12;
const WORD_GAP = 5;
const MAX_SAME_PATTERNS = 2;

type ExerciseOptions = {
	kind: "patterns" | "words";
	/** Every key the learner has reached. Nothing else is ever asked for. */
	keys: string;
	/** Keys to practise most, such as new or weak ones. */
	focus?: string;
	lines: number;
	/** The same seed gives the same exercise. */
	seed: number;
	/** Shortest and longest word to use. */
	wordLength?: [min: number, max: number];
	/** The most characters in a line. */
	lineLength?: number;
};

/** The listed words that can be typed with these keys. */
export function wordsFor(
	keys: string,
	[min, max]: [number, number] = [2, MAX_LINE_LENGTH],
) {
	return WORDS.filter(
		(word) =>
			word.length >= min &&
			word.length <= max &&
			[...word].every((char) => keys.includes(char)),
	);
}

/** Writes lines to type. Real words are mixed with patterns when few fit. */
export function generateLines(options: ExerciseOptions): string[] {
	const {
		kind,
		lines,
		seed,
		wordLength,
		lineLength = MAX_LINE_LENGTH,
	} = options;
	const random = createRandom(seed);
	const keys = options.keys.replaceAll(" ", "");
	if (!keys) throw new Error("An exercise needs at least one key");
	const known = [...(options.focus ?? "")].filter((key) => keys.includes(key));
	const focus = known.length > 0 ? known : [...keys];
	const words = kind === "words" ? wordsFor(keys, wordLength) : [];
	const used: string[] = [];

	function nextItem() {
		// Taking turns means that every focus key comes up in patterns.
		const target = focus[used.length % focus.length];
		const wantsWord = words.length >= ENOUGH_WORDS || used.length % 2 === 0;
		const word = wantsWord && pickWord(words, target, used, random);
		return word || makePattern(keys, target, focus, used, random);
	}

	const result: string[] = [];
	let line = "";
	while (result.length < lines) {
		const item = nextItem();
		used.push(item);
		if (line && line.length + 1 + item.length > lineLength) {
			result.push(line);
			line = item;
		} else line = line ? `${line} ${item}` : item;
	}
	return result;
}

/** Undefined when every word was used too recently. */
function pickWord(
	words: string[],
	target: string,
	used: string[],
	random: Random,
): string | undefined {
	const recent = used.slice(-WORD_GAP);
	const fresh = words.filter((word) => !recent.includes(word));
	const focused = fresh.filter((word) => word.includes(target));
	// Some words without the target, so that a rare key does not repeat a few.
	const pool = focused.length > 0 && random() < 2 / 3 ? focused : fresh;
	return pick(pool, random);
}

/** Two to four letters with the target among them, mostly focus keys. */
function makePattern(
	keys: string,
	target: string,
	focus: string[],
	used: string[],
	random: Random,
): string {
	const last = used.slice(-MAX_SAME_PATTERNS);
	for (let attempt = 0; attempt < 50; attempt += 1) {
		const letters = Array.from({ length: 2 + Math.floor(random() * 3) }, () =>
			random() < 0.5 ? pick(focus, random) : pick(keys, random),
		);
		letters[Math.floor(random() * letters.length)] = target;
		const pattern = letters.join("");
		const isThirdInARow =
			last.length === MAX_SAME_PATTERNS && last.every((p) => p === pattern);
		if (!isThirdInARow && !hasBlockedLetters(pattern)) return pattern;
	}
	// Two of one key is never blocked, and its length differs from the rest.
	return target.repeat(last.every((p) => p === target.repeat(2)) ? 3 : 2);
}
