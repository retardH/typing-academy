/** Returns a number from 0 up to 1. The same seed gives the same numbers. */
export type Random = () => number;

/** The mulberry32 generator. Good enough for exercises, not for secrets. */
export function createRandom(seed: number): Random {
	let state = seed | 0;
	return () => {
		state = (state + 0x6d2b79f5) | 0;
		let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
		mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed);
		return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
	};
}

export function pick<T>(items: ArrayLike<T>, random: Random): T {
	return items[Math.floor(random() * items.length)];
}
