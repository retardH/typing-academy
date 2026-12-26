import { hasBlockedLetters } from "./blocked";
import { ENOUGH_WORDS, wordsFor } from "./generate";
import { pick, type Random } from "./random";

const SHORTEST = 3;
const WEAK_SHARE = 1 / 3;

type SingleOptions = {
	/** Every key the learner has reached. */
	keys: string;
	/** Learned keys that are often missed. */
	weak?: string;
	/** The longest word to use. Codes have three letters. */
	longest: number;
	/** On screen now. The new one starts with a different letter. */
	shown: string[];
	/** Not to be used again yet. */
	recent: string[];
	random: Random;
};

/**
 * One thing to type on its own, such as in a game. A real word, or a code of
 * three letters when few words fit the keys.
 */
export function pickSingle(options: SingleOptions): string {
	const { weak = "", longest, shown, recent, random } = options;
	const keys = [...options.keys].filter((key) => key !== " ");
	const free = keys.filter((key) => !shown.some((item) => item[0] === key));
	const starts = free.length > 0 ? free : keys;

	const words = wordsFor(options.keys, [SHORTEST, longest]);
	const fresh = words.filter(
		(word) => starts.includes(word[0]) && !recent.includes(word),
	);
	const wantsWord = words.length >= ENOUGH_WORDS || random() < 1 / 2;
	if (fresh.length > 0 && wantsWord) {
		const hard = fresh.filter((word) =>
			[...word].some((char) => weak.includes(char)),
		);
		return pick(
			hard.length > 0 && random() < WEAK_SHARE ? hard : fresh,
			random,
		);
	}

	for (let attempt = 0; attempt < 50; attempt += 1) {
		const code = `${pick(starts, random)}${pick(keys, random)}${pick(keys, random)}`;
		if (!recent.includes(code) && !hasBlockedLetters(code)) return code;
	}
	// Two of one key is never blocked.
	return pick(starts, random).repeat(2);
}
