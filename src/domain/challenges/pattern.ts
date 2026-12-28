import { hasBlockedLetters } from "./blocked";
import { pick, type Random } from "./random";

const SHORTEST = 2;
const WEAK_SHARE = 1 / 3;

type PatternOptions = {
	/** Every key the learner has reached. Space is left out. */
	keys: string;
	/** Learned keys that are often missed. */
	weak?: string;
	longest: number;
	/** The one before, which is read together with this one. */
	previous?: string;
	random: Random;
};

/** A few letters to type in one go, such as "fj" or "dkf". */
export function pickPattern({
	keys: allKeys,
	weak = "",
	longest,
	previous = "",
	random,
}: PatternOptions): string {
	const keys = allKeys.replaceAll(" ", "");
	const known = [...weak].filter((key) => keys.includes(key));
	const length = SHORTEST + Math.floor(random() * (longest - SHORTEST + 1));
	const wantsWeak = known.length > 0 && random() < WEAK_SHARE;
	for (let attempt = 0; attempt < 50; attempt += 1) {
		const letters = Array.from({ length }, () => pick(keys, random));
		if (wantsWeak) letters[Math.floor(random() * length)] = pick(known, random);
		const pattern = letters.join("");
		if (pattern !== previous && !hasBlockedLetters(previous + pattern))
			return pattern;
	}
	// Two of one key is never blocked.
	return pick(keys, random).repeat(2);
}
