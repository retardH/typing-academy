/** Counts down only between `start` and `stop`. */
export function createTimer(limitMs: number) {
	let used = 0;
	let from: number | null = null;
	const usedBy = (atMs: number) =>
		used + (from === null ? 0 : Math.max(0, atMs - from));

	return {
		/** Does nothing while already counting. */
		start(atMs: number) {
			from ??= atMs;
		},
		stop(atMs: number) {
			used = usedBy(atMs);
			from = null;
		},
		left(atMs: number) {
			return Math.max(0, limitMs - usedBy(atMs));
		},
	};
}

/** Such as "1:05". Rounds up, so it reaches 0:00 only at the end. */
export function formatTime(ms: number) {
	const seconds = Math.ceil(ms / 1000);
	return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}
